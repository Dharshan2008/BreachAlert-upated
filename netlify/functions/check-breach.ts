import type { Handler } from '@netlify/functions';

export const handler: Handler = async (event, context) => {
  // CORS headers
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
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Email parameter is required' })
      };
    }

    const normalizedEmail = email.trim().toLowerCase();
    
    const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
    const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
    const cacheKey = `breachalert:scan:${normalizedEmail}`;
    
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
            return {
              statusCode: 200,
              headers,
              body: JSON.parse(cacheData.result) // Result is stringified JSON from SET
            };
          }
        }
      } catch (e) {
        console.error('Redis cache GET error:', e);
        // Fallback to API safely
      }
    }

    // 2. Call XposedOrNot API
    const checkUrl = `https://api.xposedornot.com/v1/check-email/${encodeURIComponent(normalizedEmail)}`;
    
    console.log(`Checking XposedOrNot for ${normalizedEmail}`);
    
    const response = await fetch(checkUrl);
    
    let resultBody: any = null;
    
    if (response.status === 404) {
      resultBody = { 
        email: normalizedEmail,
        breaches: [], // Normalized to empty array instead of null
        message: 'No known breaches found.',
        provider: 'XposedOrNot',
        timestamp: new Date().toISOString()
      };
    } else if (response.status === 429) {
      return {
        statusCode: 429,
        headers,
        body: JSON.stringify({ 
          error: 'Rate limited',
          message: 'Scan temporarily unavailable. Please try again later.'
        })
      };
    } else if (!response.ok) {
      console.error(`XposedOrNot API returned ${response.status}`);
      return {
        statusCode: 502,
        headers,
        body: JSON.stringify({ 
          error: 'Upstream API error',
          message: 'Unable to reach breach intelligence service.'
        })
      };
    } else {
      const data = await response.json();
      const breaches = data.breaches && data.breaches.length > 0 && Array.isArray(data.breaches[0]) 
          ? data.breaches[0] 
          : (data.breaches || []);
          
      resultBody = {
        email: normalizedEmail,
        breaches: breaches,
        summary: data.metrics || null,
        provider: 'XposedOrNot',
        timestamp: new Date().toISOString()
      };
    }
    
    const finalResponseBody = JSON.stringify(resultBody);
    
    // 3. Store in Redis
    if (resultBody && UPSTASH_URL && UPSTASH_TOKEN) {
      try {
        // TTL 86400 seconds (24 hours)
        await fetch(`${UPSTASH_URL}/set/${encodeURIComponent(cacheKey)}?ex=86400`, {
          method: 'POST',
          headers: { 
            Authorization: `Bearer ${UPSTASH_TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(finalResponseBody)
        });
        console.log(`Cache SET for ${normalizedEmail}`);
      } catch (e) {
        console.error('Redis cache SET error:', e);
      }
    }

    return {
      statusCode: 200,
      headers,
      body: finalResponseBody
    };

  } catch (error) {
    console.error('Error in check-breach:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during the scan.'
      })
    };
  }
};
