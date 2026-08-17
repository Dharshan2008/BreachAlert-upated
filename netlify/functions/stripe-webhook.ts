import type { Handler } from '@netlify/functions';

export const handler: Handler = async (event) => {
  // 1. Verify Stripe Webhook Signature
  // 2. Parse event (e.g. checkout.session.completed, customer.subscription.updated)
  // 3. Update 'subscriptions' table in Supabase
  
  return {
    statusCode: 501,
    body: JSON.stringify({ error: 'Not Implemented', message: 'Stripe webhook is pending configuration.' })
  };
};
