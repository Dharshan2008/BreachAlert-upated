import type { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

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
    const authHeader = event.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Unauthorized' }) };
    }
    const token = authHeader.split(' ')[1];

    const { email } = JSON.parse(event.body || '{}');
    if (!email) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Email required' }) };
    }

    const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
    const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    const RESEND_KEY = process.env.RESEND_API_KEY;

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Supabase configuration missing' }) };
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    
    // Verify user JWT token to get their real userId securely
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Invalid or expired token' }) };
    }
    const userId = user.id;

    const normalizedEmail = email.trim().toLowerCase();

    // 1. Enforce Server-Side Plan Limits
    // Default to Free plan limit of 1
    let emailLimit = 1;
    
    // Check if user has a subscription
    const { data: subData } = await supabase.from('subscriptions').select('plan, status').eq('user_id', userId).single();
    if (subData && subData.status === 'Active' && subData.plan === 'Family') {
      emailLimit = 5;
    }
    
    // Get current count
    const { count, error: countError } = await supabase
      .from('monitored_emails')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);
      
    if (countError) throw countError;
    
    if (count !== null && count >= emailLimit) {
      return { statusCode: 403, headers, body: JSON.stringify({ error: `Plan limit reached. Your current plan allows ${emailLimit} email(s).` }) };
    }
    
    // 2. Generate secure token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    // 3. Insert to DB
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

    // 4. Send Email via Resend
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
