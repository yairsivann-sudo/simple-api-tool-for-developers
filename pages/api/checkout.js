import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { priceId = 'price_1234567890abcdefg' } = req.body; // Default price ID for $9/month

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/app?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/pricing`,
      metadata: {
        userId: req.headers['x-user-id'] || 'anonymous',
      },
      allow_promotion_codes: true,
      billing_address_collection: 'required',
      customer_email: req.body.email,
    });

    res.status(200).json({
      sessionId: session.id,
      url: session.url
    });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    
    if (error.type === 'StripeCardError') {
      res.status(400).json({ error: 'Your card was declined.' });
    } else if (error.type === 'StripeRateLimitError') {
      res.status(429).json({ error: 'Too many requests made to the API too quickly.' });
    } else if (error.type === 'StripeInvalidRequestError') {
      res.status(400).json({ error: 'Invalid parameters were supplied to Stripe\'s API.' });
    } else if (error.type === 'StripeAPIError') {
      res.status(500).json({ error: 'An error occurred internally with Stripe\'s API.' });
    } else if (error.type === 'StripeConnectionError') {
      res.status(500).json({ error: 'Network communication with Stripe failed.' });
    } else if (error.type === 'StripeAuthenticationError') {
      res.status(401).json({ error: 'Authentication with Stripe\'s API failed.' });
    } else {
      res.status(500).json({ error: 'An unexpected error occurred.' });
    }
  }
}