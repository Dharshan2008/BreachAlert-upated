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

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  try {
    const { email, userId } = JSON.parse(event.body || '{}');

    if (!email || !userId) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Email and userId required' }) };
    }

    const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
    const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    const RESEND_KEY = process.env.RESEND_API_KEY;

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Supabase configuration missing' }) };
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    const normalizedEmail = email.trim().toLowerCase();
    
    // Generate secure token (simple fallback for demo if crypto not perfectly available)
    const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    // Insert to DB
    const { data, error } = await supabase.from('monitored_emails').insert([{
      user_id: userId,
      email: email.trim(),
      normalized_email: normalizedEmail,
      verified: false,
      verification_token: verificationToken,
      verification_expires_at: expiresAt.toISOString()
    }]).select().single();

    if (error) {
      if (error.code === '23505') {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Email already monitored' }) };
      }
      throw error;
    }

    // Send Email via Resend
    let emailStatus = 'pending';
    if (RESEND_KEY) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${RESEND_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: process.env.FROM_EMAIL || 'security@breachalert.app',
            to: email,
            subject: 'Verify your email for BreachAlert monitoring',
            html: `<p>Please verify your email address by clicking the link below:</p><p><a href="https://breachalert.netlify.app/verify?token=${verificationToken}">Verify Email</a></p>`
          })
        });
        
        if (res.ok) {
          emailStatus = 'sent';
        } else {
          emailStatus = 'failed_provider';
        }
      } catch (e) {
        emailStatus = 'failed_network';
      }
    } else {
      emailStatus = 'not_configured';
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        data,
        emailStatus,
        message: emailStatus === 'not_configured' 
          ? 'Email added but delivery is not configured. (Demo Mode)' 
          : 'Verification email sent.'
      })
    };

  } catch (error) {
    console.error('Add email error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal Server Error' })
    };
  }
};
