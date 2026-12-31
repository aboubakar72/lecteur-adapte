// Crée les images d'un livre (fiche personnages, puis pages) avec un modèle GPT-Image déployé dans Microsoft Foundry.
// La clé reste côté serveur. Réglages : IMAGE_ENDPOINT, IMAGE_KEY, IMAGE_DEPLOYMENT (obligatoires),
// IMAGE_QUALITY, IMAGE_DAILY_LIMIT, IMAGE_API_VERSION (facultatifs).
// Accès : rôle « enseignant » (invitation Static Web Apps), vérifié par la route ET ici.
const { app } = require('@azure/functions');

const ROLE = 'enseignant';
const MAX_PROMPT = 6000;
const MAX_REF = 8 * 1024 * 1024;
const TIMEOUT_MS = 43000; // Static Web Apps coupe les appels d'API à 45 s
// Règle du projet : dessin animé uniquement. Ajoutée ici pour qu'aucune demande ne puisse l'enlever.
const SAFE = 'MANDATORY STYLE, overrides any other style request above: 2D cartoon only, clean bold outlines, flat bright colours, simple rounded shapes, friendly cartoon faces. Never a photo, never photorealistic, never a realistic 3D render. If the reference image is not a cartoon, redraw it as a cartoon. Kind, calm and safe for young children. No text, letters, logos or watermarks in the image.';

// Un enfant dessiné de face avait son dessin à l'envers : on montre la page par-dessus son épaule.
const LOGIC = 'If a character reads, writes or draws, show the scene from behind, over the shoulder, so the book or drawing is the right way up both for the character and for the viewer. Never show a page or drawing upside down for the character using it. Objects, hands and tools must be used in a natural, correct way.';
const ONLY = {
  sheet: 'This is a reference sheet: isolated characters and objects only, on a plain background. No story scenes, no panels, no frames, no background landscape. Characters stand, facing the viewer, and wear all their usual clothes and accessories.',
  page: 'One single full-frame scene. No panels, no comic grid, no split image. Use the reference sheet only for how characters and objects look, not for its layout.'
};

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const reply = (status, body) => ({ status, headers, body: JSON.stringify(body) });

// Compteur en mémoire : un frein utile, pas un plafond garanti (remis à zéro si Azure redémarre la fonction).
let day = '', used = 0;
function takeOne(limit) {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) { day = d; used = 0; }
  if (used >= limit) return false;
  used++;
  return true;
}

function roles(request) {
  try {
    const p = JSON.parse(Buffer.from(request.headers.get('x-ms-client-principal') || '', 'base64').toString('utf8'));
    return Array.isArray(p.userRoles) ? p.userRoles.map(r => String(r).toLowerCase()) : [];
  } catch (e) { return []; }
}

function imageType(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  return '';
}

async function handler(request, context) {
  if (!roles(request).includes(ROLE)) return reply(403, { error: 'forbidden' });

  const endpoint = (process.env.IMAGE_ENDPOINT || '').trim().replace(/\/+$/, '');
  const key = (process.env.IMAGE_KEY || '').trim();
  const deployment = (process.env.IMAGE_DEPLOYMENT || '').trim();
  let host = '';
  try { const u = new URL(endpoint); if (u.protocol === 'https:') host = u.origin; } catch (e) { /* adresse absente ou invalide */ }
  if (!host || !key || !deployment) return reply(503, { error: 'not_configured' });

  let body;
  try { body = await request.json(); } catch (e) { return reply(400, { error: 'bad_request' }); }
  const kind = body && body.kind;
  const prompt = body && typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if ((kind !== 'sheet' && kind !== 'page') || !prompt || prompt.length > MAX_PROMPT) return reply(400, { error: 'bad_request' });

  let ref = null, type = '';
  if (kind === 'page') {
    if (typeof body.ref !== 'string' || body.ref.length > MAX_REF * 1.4) return reply(400, { error: 'sheet_required' });
    ref = Buffer.from(body.ref, 'base64');
    type = imageType(ref);
    if (!type || ref.length > MAX_REF) return reply(400, { error: 'sheet_required' });
  }

  const n = parseInt(process.env.IMAGE_DAILY_LIMIT || '', 10);
  if (!takeOne(Number.isFinite(n) && n >= 0 ? n : 60)) return reply(429, { error: 'daily_limit' });

  const q = (process.env.IMAGE_QUALITY || '').trim().toLowerCase();
  const fields = {
    prompt: `${prompt}\n\n${ONLY[kind]}\n${LOGIC}\n${SAFE}`, n: '1', size: '1536x1024',
    quality: ['low', 'medium', 'high'].includes(q) ? q : 'medium',
    output_format: 'jpeg', output_compression: '88'
  };
  const version = encodeURIComponent((process.env.IMAGE_API_VERSION || '2025-04-01-preview').trim());
  const base = `${host}/openai/deployments/${encodeURIComponent(deployment)}/images`;
  const init = { method: 'POST', headers: { 'api-key': key }, signal: AbortSignal.timeout(TIMEOUT_MS) };
  let url;
  if (kind === 'page') {
    url = `${base}/edits?api-version=${version}`;
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.append(k, v);
    form.append('image[]', new Blob([ref], { type }), type === 'image/png' ? 'fiche.png' : 'fiche.jpg');
    init.body = form;
  } else {
    url = `${base}/generations?api-version=${version}`;
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify({ ...fields, n: 1, output_compression: 88 });
  }

  try {
    const r = await fetch(url, init);
    const text = await r.text();
    let data = {};
    try { data = JSON.parse(text); } catch (e) { /* réponse non JSON */ }
    if (r.ok) {
      const image = data.data && data.data[0] && data.data[0].b64_json;
      return image ? reply(200, { image, type: 'image/jpeg' }) : reply(502, { error: 'failed' });
    }
    const code = String((data.error && data.error.code) || '');
    context.warn(`Images : ${r.status} ${code}`); // jamais le texte ni la clé dans les journaux
    if (/content.?filter|content_policy|moderation/i.test(code)) return reply(422, { error: 'filtered' });
    if (r.status === 429) return reply(429, { error: 'busy' });
    if (r.status === 401 || r.status === 403) return reply(502, { error: 'bad_key' });
    if (r.status === 404) return reply(502, { error: 'bad_deployment' });
    return reply(502, { error: 'failed' });
  } catch (e) {
    const slow = e && (e.name === 'TimeoutError' || e.name === 'AbortError');
    context.warn(`Images : ${slow ? 'délai dépassé' : 'appel impossible'}`);
    return reply(slow ? 504 : 502, { error: slow ? 'timeout' : 'failed' });
  }
}

app.http('book-image', { methods: ['POST'], authLevel: 'anonymous', route: 'book-image', handler });
