import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { openDb } from '@/lib/database';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request) {
  try {
    const body = await request.text();
    const headersList = headers();
    const signature = headersList.get('stripe-signature');

    if (!signature) {
      console.error('No Stripe signature found');
      return NextResponse.json(
        { error: 'No signature found' },
        { status: 400 }
      );
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, endpointSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json(
        { error: `Webhook Error: ${err.message}` },
        { status: 400 }
      );
    }

    const db = await openDb();

    // Handle the event
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(db, event.data.object);
        break;
      
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(db, event.data.object);
        break;
      
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(db, event.data.object);
        break;
      
      case 'invoice.payment_failed':
        await handlePaymentFailed(db, event.data.object);
        break;
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function handleSubscriptionUpdate(db, subscription) {
  try {
    const customerId = subscription.customer;
    const subscriptionId = subscription.id;
    const status = subscription.status;
    const currentPeriodEnd = new Date(subscription.current_period_end * 1000).toISOString();
    
    // Get customer email from Stripe
    const customer = await stripe.customers.retrieve(customerId);
    const email = customer.email;

    if (!email) {
      console.error('No email found for customer:', customerId);
      return;
    }

    // Update or create user subscription
    await db.run(`
      INSERT OR REPLACE INTO users (
        email, 
        subscription_id, 
        subscription_status, 
        subscription_end,
        api_key,
        created_at,
        updated_at
      ) VALUES (
        ?, ?, ?, ?, 
        COALESCE((SELECT api_key FROM users WHERE email = ?), ?),
        COALESCE((SELECT created_at FROM users WHERE email = ?), datetime('now')),
        datetime('now')
      )
    `, [
      email,
      subscriptionId,
      status,
      currentPeriodEnd,
      email,
      generateApiKey(),
      email
    ]);

    console.log(`Subscription updated for ${email}: ${status}`);
  } catch (error) {
    console.error('Error handling subscription update:', error);
  }
}

async function handleSubscriptionDeleted(db, subscription) {
  try {
    const subscriptionId = subscription.id;
    
    // Update subscription status to canceled
    await db.run(`
      UPDATE users 
      SET subscription_status = 'canceled',
          updated_at = datetime('now')
      WHERE subscription_id = ?
    `, [subscriptionId]);

    console.log(`Subscription canceled: ${subscriptionId}`);
  } catch (error) {
    console.error('Error handling subscription deletion:', error);
  }
}

async function handlePaymentSucceeded(db, invoice) {
  try {
    const subscriptionId = invoice.subscription;
    
    if (!subscriptionId) return;
    
    // Update last payment date
    await db.run(`
      UPDATE users 
      SET last_payment = datetime('now'),
          updated_at = datetime('now')
      WHERE subscription_id = ?
    `, [subscriptionId]);

    console.log(`Payment succeeded for subscription: ${subscriptionId}`);
  } catch (error) {
    console.error('Error handling payment success:', error);
  }
}

async function handlePaymentFailed(db, invoice) {
  try {
    const subscriptionId = invoice.subscription;
    
    if (!subscriptionId) return;
    
    // Log failed payment - Stripe handles retry logic
    console.log(`Payment failed for subscription: ${subscriptionId}`);
    
    // Optionally update a failed_payments_count or similar field
    await db.run(`
      UPDATE users 
      SET updated_at = datetime('now')
      WHERE subscription_id = ?
    `, [subscriptionId]);
  } catch (error) {
    console.error('Error handling payment failure:', error);
  }
}

function generateApiKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'ak_';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}