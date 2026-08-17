import type { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

export const handler: Handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const email = event.queryStringParameters?.email;

    if (!email) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Email parameter is required' }) };
    }

    const normalizedEmail = email.trim().toLowerCase();
    
    const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
    const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
    const cacheKey = `breachalert:scan:${normalizedEmail}`;
    
    const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
    const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    const RESEND_KEY = process.env.RESEND_API_KEY;
    const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

    if (!supabase) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Supabase not configured' }) };
    }

    // Strict Server-Side Ownership & Verification Check
    const authHeader = event.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Unauthorized scan request' }) };
    }
    const token = authHeader.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Invalid authentication token' }) };
    }

    const { data: emailRecord, error: emailError } = await supabase
      .from('monitored_emails')
      .select('id, verified')
      .eq('user_id', user.id)
      .eq('normalized_email', normalizedEmail)
      .single();

    if (emailError || !emailRecord) {
      return { statusCode: 403, headers, body: JSON.stringify({ error: 'You do not have permission to scan this email' }) };
    }

    if (!emailRecord.verified) {
      return { statusCode: 403, headers, body: JSON.stringify({ error: 'Email ownership must be verified before scanning' }) };
    }

    let resultBody: any = null;

    // 1. Check Redis Cache
    if (UPSTASH_URL && UPSTASH_TOKEN) {
      try {
        const cacheRes = await fetch(`${UPSTASH_URL}/get/${encodeURIComponent(cacheKey)}`, {
          headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` }
        });
        if (cacheRes.ok) {
          const cacheData = await cacheRes.json();
          if (cacheData.result) {
            console.log(`Cache HIT for ${normalizedEmail}`);
            resultBody = JSON.parse(cacheData.result);
          }
        }
      } catch (e) {
        console.error('Redis cache GET error:', e);
      }
    }

    // 2. Call XposedOrNot API if cache missed
    if (!resultBody) {
      const checkUrl = `https://api.xposedornot.com/v1/check-email/${encodeURIComponent(normalizedEmail)}`;
      console.log(`Checking XposedOrNot for ${normalizedEmail}`);
      const response = await fetch(checkUrl);
      
      if (response.status === 404) {
        resultBody = { 
          email: normalizedEmail,
          breaches: [],
          message: 'No known breaches found.',
          provider: 'XposedOrNot',
          timestamp: new Date().toISOString()
        };
      } else if (response.status === 429) {
        return { statusCode: 429, headers, body: JSON.stringify({ error: 'Rate limited', message: 'Scan temporarily unavailable. Please try again later.' }) };
      } else if (!response.ok) {
        return { statusCode: 502, headers, body: JSON.stringify({ error: 'Upstream API error', message: 'Unable to reach breach intelligence service.' }) };
      } else {
        const data = await response.json();
        const breaches = data.breaches && data.breaches.length > 0 && Array.isArray(data.breaches[0]) ? data.breaches[0] : (data.breaches || []);
        resultBody = {
          email: normalizedEmail,
          breaches: breaches,
          summary: data.metrics || null,
          provider: 'XposedOrNot',
          timestamp: new Date().toISOString()
        };
      }

      // Store in Redis
      if (UPSTASH_URL && UPSTASH_TOKEN) {
        try {
          await fetch(`${UPSTASH_URL}/set/${encodeURIComponent(cacheKey)}?ex=86400`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${UPSTASH_TOKEN}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(JSON.stringify(resultBody))
          });
        } catch (e) { console.error('Redis cache SET error:', e); }
      }
    }

    // 3. Update Supabase and Trigger Alerts
    if (supabase && resultBody.breaches.length > 0) {
      try {
        const { data: monitoredEmails } = await supabase
          .from('monitored_emails')
          .select('id, user_id, email, verified')
          .eq('normalized_email', normalizedEmail)
          .eq('verified', true);

        if (monitoredEmails && monitoredEmails.length > 0) {
          for (const emailRecord of monitoredEmails) {
            // Update last_scanned_at
            await supabase.from('monitored_emails').update({ last_scanned_at: new Date().toISOString() }).eq('id', emailRecord.id);

            for (const breachName of resultBody.breaches) {
              // Try to insert breach_event
              const { data: breachEvent, error: breachError } = await supabase
                .from('breach_events')
                .insert({
                  monitored_email_id: emailRecord.id,
                  breach_name: breachName,
                  source: 'XposedOrNot'
                })
                .select()
                .single();

              // If insertion succeeded, it's a NEW breach
              if (!breachError && breachEvent) {
                console.log(`New breach found: ${breachName} for email ${emailRecord.email}`);
                
                // Create Alert
                await supabase.from('alerts').insert({
                  user_id: emailRecord.user_id,
                  monitored_email_id: emailRecord.id,
                  breach_event_id: breachEvent.id,
                  type: 'New Breach Detected',
                  status: 'Unread'
                });

                // Send Resend Email MVP
                if (RESEND_KEY) {
                  try {
                    await fetch('https://api.resend.com/emails', {
                      method: 'POST',
                      headers: { 'Authorization': `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        from: process.env.FROM_EMAIL || 'security@breachalert.app',
                        to: emailRecord.email,
                        subject: `BreachAlert Security Alert: ${breachName}`,
                        html: `<p><strong>BreachAlert Security Alert</strong></p>
                               <p>Your monitored email <strong>${emailRecord.email}</strong> was found in a data breach: <strong>${breachName}</strong>.</p>
                               <p><strong>Recommended Action:</strong> Change your passwords immediately and enable 2FA where possible.</p>`
                      })
                    });
                  } catch (emailErr) {
                    console.error('Failed to send Resend alert:', emailErr);
                  }
                } else {
                  console.log('RESEND_KEY not configured. Skipping email alert dispatch.');
                }
              }
            }
          }
        }
      } catch (dbErr) {
        console.error('Supabase update error:', dbErr);
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(resultBody)
    };

  } catch (error) {
    console.error('Error in check-breach:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal Server Error', message: 'An unexpected error occurred during the scan.' })
    };
  }
};

