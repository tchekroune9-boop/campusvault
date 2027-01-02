// Vercel serverless function: validates a Turnstile token using the private secret.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed.' });
  }

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error('TURNSTILE_SECRET_KEY is not configured.');
    return res.status(500).json({ success: false, error: 'Security verification is temporarily unavailable.' });
  }

  const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
  if (!token || token.length > 2048) {
    return res.status(400).json({ success: false, error: 'Missing or invalid verification token.' });
  }

  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token);
    if (req.headers['x-forwarded-for']) {
      form.set('remoteip', String(req.headers['x-forwarded-for']).split(',')[0].trim());
    }

    const verifyResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString()
    });
    const result = await verifyResponse.json();

    if (!verifyResponse.ok || result.success !== true) {
      console.warn('Turnstile verification rejected:', result['error-codes'] || 'unknown error');
      return res.status(400).json({ success: false, error: 'Security verification failed. Please try again.' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Turnstile verification request failed:', error);
    return res.status(502).json({ success: false, error: 'Could not verify the security check. Please try again.' });
  }
};
