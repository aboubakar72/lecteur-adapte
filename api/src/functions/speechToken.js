// Donne au navigateur un jeton Azure Speech valable 10 minutes.
// La clé reste côté serveur : paramètres de l'application SPEECH_KEY et SPEECH_REGION.
const { app } = require('@azure/functions');

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };

app.http('speech-token', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'speech-token',
  handler: async (request, context) => {
    const key = process.env.SPEECH_KEY;
    const region = (process.env.SPEECH_REGION || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!key || !region) {
      return { status: 503, headers, body: JSON.stringify({ error: 'not_configured' }) };
    }
    try {
      const r = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
        method: 'POST',
        headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Length': '0' }
      });
      if (!r.ok) {
        context.warn(`issueToken a répondu ${r.status}`);
        return { status: 502, headers, body: JSON.stringify({ error: 'token_failed', status: r.status }) };
      }
      const token = await r.text();
      return { status: 200, headers, body: JSON.stringify({ token, region }) };
    } catch (e) {
      context.error(e);
      return { status: 502, headers, body: JSON.stringify({ error: 'token_failed' }) };
    }
  }
});
