import type { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

export const handler: Handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const token = event.queryStringParameters?.token;

    if (!token) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Verification token is required' }) };
    }

    const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
    const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Supabase configuration missing' }) };
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

    // Find the token
    const { data, error } = await supabase
      .from('monitored_emails')
      .select('id, verification_expires_at, verified')
      .eq('verification_token', token)
      .single();

    if (error || !data) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'Invalid verification token' }) };
    }

    if (data.verified) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Email is already verified' }) };
    }

    const expiresAt = new Date(data.verification_expires_at);
    if (new Date() > expiresAt) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Verification link has expired. Please remove and re-add the email.' }) };
    }

    // Mark as verified
    const { error: updateError } = await supabase
      .from('monitored_emails')
      .update({
        verified: true,
        verification_token: null,
        verification_expires_at: null
      })
      .eq('id', data.id);

    if (updateError) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Failed to verify email' }) };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: 'Email verified successfully.' })
    };

  } catch (error) {
    console.error('Verify email error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal Server Error' })
    };
  }
};
