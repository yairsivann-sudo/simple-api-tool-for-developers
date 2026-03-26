import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is required');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

export { stripe };

// Create a subscription checkout session
export async function createCheckoutSession(customerId, priceId, successUrl, cancelUrl) {
  try {
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      subscription_data: {
        trial_period_days: 7,
      },
    });
    
    return { sessionId: session.id, url: session.url };
  } catch (error) {
    console.error('Error creating checkout session:', error);
    throw error;
  }
}

// Create a customer portal session
export async function createPortalSession(customerId, returnUrl) {
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
    
    return { url: session.url };
  } catch (error) {
    console.error('Error creating portal session:', error);
    throw error;
  }
}

// Create or retrieve a customer
export async function createOrGetCustomer(email, name) {
  try {
    // Try to find existing customer
    const existingCustomers = await stripe.customers.list({
      email: email,
      limit: 1,
    });
    
    if (existingCustomers.data.length > 0) {
      return existingCustomers.data[0];
    }
    
    // Create new customer
    const customer = await stripe.customers.create({
      email: email,
      name: name,
      metadata: {
        created_via: 'simple-api-tool',
      },
    });
    
    return customer;
  } catch (error) {
    console.error('Error creating/getting customer:', error);
    throw error;
  }
}

// Get subscription by customer ID
export async function getSubscription(customerId) {
  try {
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'active',
      limit: 1,
    });
    
    return subscriptions.data[0] || null;
  } catch (error) {
    console.error('Error getting subscription:', error);
    throw error;
  }
}

// Check if customer has active subscription
export async function hasActiveSubscription(customerId) {
  try {
    const subscription = await getSubscription(customerId);
    return !!subscription;
  } catch (error) {
    console.error('Error checking subscription status:', error);
    return false;
  }
}

// Create a usage record for metered billing (if needed)
export async function createUsageRecord(subscriptionItemId, quantity) {
  try {
    const usageRecord = await stripe.subscriptionItems.createUsageRecord(
      subscriptionItemId,
      {
        quantity: quantity,
        timestamp: Math.floor(Date.now() / 1000),
        action: 'increment',
      }
    );
    
    return usageRecord;
  } catch (error) {
    console.error('Error creating usage record:', error);
    throw error;
  }
}

// Verify webhook signature
export function verifyWebhookSignature(payload, signature) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('STRIPE_WEBHOOK_SECRET is required');
  }
  
  try {
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
    return event;
  } catch (error) {
    console.error('Error verifying webhook signature:', error);
    throw error;
  }
}

// Price configurations
export const PRICE_CONFIG = {
  monthly: {
    amount: 900, // $9.00 in cents
    currency: 'usd',
    interval: 'month',
    product_name: 'API Tool Pro',
  },
};

// Create a price (run once in setup)
export async function createPrice() {
  try {
    // First create a product
    const product = await stripe.products.create({
      name: 'Simple API Tool Pro',
      description: 'Professional API testing and documentation tool',
      metadata: {
        type: 'subscription',
      },
    });
    
    // Then create the price
    const price = await stripe.prices.create({
      unit_amount: PRICE_CONFIG.monthly.amount,
      currency: PRICE_CONFIG.monthly.currency,
      recurring: {
        interval: PRICE_CONFIG.monthly.interval,
      },
      product: product.id,
      metadata: {
        plan: 'pro',
      },
    });
    
    console.log('Created price:', price.id);
    console.log('Created product:', product.id);
    
    return { price, product };
  } catch (error) {
    console.error('Error creating price:', error);
    throw error;
  }
}

// Helper to format currency
export function formatCurrency(amountInCents, currency = 'usd') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100);
}