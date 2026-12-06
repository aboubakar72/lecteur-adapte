// MaLecture : récupère une page web (ou un PDF / Word / texte) pour la lire à voix haute.
// Une page HTML est renvoyée en texte simple { title, text } ; un fichier est renvoyé tel quel.
const { app } = require('@azure/functions');

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const MAX_BYTES = 15 * 1024 * 1024;
const PRIVATE_HOST = /^(localhost|0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[|::1|metadata\.)/i;

const fail = (status, error) => ({ status, headers: JSON_HEADERS, body: JSON.stringify({ error }) });

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë',
  agrave: 'à', acirc: 'â', auml: 'ä', ccedil: 'ç', icirc: 'î', iuml: 'ï', ocirc: 'ô', ouml: 'ö', ugrave: 'ù',
  ucirc: 'û', uuml: 'ü', Eacute: 'É', Egrave: 'È', Agrave: 'À', Ccedil: 'Ç', oelig: 'œ', rsquo: '’', lsquo: '‘',
  ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', hellip: '…', mdash: '—', ndash: '–', middot: '·', copy: '©', reg: '®', trade: '™'
};
function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      try { return String.fromCodePoint(n); } catch { return m; }
    }
    return ENTITIES[e] ?? m;
  });
}

function decodeBody(buf, contentType) {
  let charset = (contentType.match(/charset=([\w-]+)/i) || [])[1];
  if (!charset) {
    const head = buf.subarray(0, 4096).toString('latin1');
    charset = (head.match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1];
  }
  try { return new TextDecoder(charset || 'utf-8').decode(buf); } catch { return new TextDecoder('utf-8').decode(buf); }
}

// Lignes d'interface fréquentes (Microsoft Learn, etc.) qui ne font pas partie du texte.
const NOISE = /^(Read in English|Lire en anglais|Edit|Modifier|Note|Remarque|Share via|Partager via|Table of contents|Table des matières|Ask Learn|Focus mode|Feedback|Commentaires|Was this page helpful\?|Cette page a-t-elle été utile\s?\?|Yes|No|Oui|Non|Access to this page requires authorization\..*|L’accès à cette page nécessite une autorisation\..*|You can try (signing in|changing directories).*|Vous pouvez essayer de .*|Skip to (main )?content|Passer au contenu principal|In this article|Dans cet article|Additional resources|Ressources supplémentaires)$/i;

function extract(html) {
  const title = decodeEntities(((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/\s+/g, ' ')).trim();
  let h = html.replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|nav|footer|aside|form|button|iframe|template|select|object)\b[\s\S]*?<\/\1>/gi, ' ');
  const pick = re => (h.match(re) || [])[1];
  let body = pick(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || pick(/<article\b[^>]*>([\s\S]*)<\/article>/i) || pick(/<body\b[^>]*>([\s\S]*)<\/body>/i) || h;
  if (!/<main\b/i.test(h)) body = body.replace(/<header\b[\s\S]*?<\/header>/gi, ' ');
  body = body
    .replace(/<h[1-6][^>]*>/gi, '\n\n# ').replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '\n- ').replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|li|tr|table|blockquote|pre|ul|ol|dd|dt|figure|figcaption|header)>/gi, '\n\n')
    .replace(/<(td|th)[^>]*>/gi, ' ').replace(/<[^>]+>/g, '');
  const text = decodeEntities(body)
    .replace(/[ \t ​]+/g, ' ').replace(/ *\n */g, '\n')
    .replace(/^(#|-)\s*$/gm, '')
    .split('\n').filter(l => !NOISE.test(l.trim())).join('\n')
    .replace(/\n{3,}/g, '\n\n').trim();
  return { title, text };
}

app.http('read-url', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'read',
  handler: async (request, context) => {
    let url;
    try { url = new URL(request.query.get('url') || ''); } catch { return fail(400, 'Lien invalide'); }
    if (!/^https?:$/.test(url.protocol) || PRIVATE_HOST.test(url.hostname) || /\.(local|internal)$/i.test(url.hostname)) {
      return fail(400, 'Lien non autorisé');
    }
    let r;
    try {
      r = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(15000),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) MaLecture/1.0',
          'Accept': 'text/html,application/xhtml+xml,application/pdf,*/*;q=0.8',
          'Accept-Language': 'fr,en;q=0.8'
        }
      });
    } catch (e) {
      context.warn(`fetch ${url.hostname}: ${e.message}`);
      return fail(502, 'La page ne répond pas');
    }
    if (!r.ok) return fail(502, `La page a répondu ${r.status}`);
    if (Number(r.headers.get('content-length') || 0) > MAX_BYTES) return fail(413, 'Fichier trop gros (15 Mo maximum)');
    const type = (r.headers.get('content-type') || '').toLowerCase();
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_BYTES) return fail(413, 'Fichier trop gros (15 Mo maximum)');

    if (type.includes('html') || (type.includes('xml') && !type.includes('officedocument'))) {
      return { status: 200, headers: JSON_HEADERS, body: JSON.stringify(extract(decodeBody(buf, type))) };
    }
    if (type.includes('pdf') || type.includes('officedocument') || type.startsWith('text/') || type.includes('octet-stream')) {
      return { status: 200, headers: { 'Content-Type': type || 'application/octet-stream', 'Cache-Control': 'no-store' }, body: buf };
    }
    return fail(415, 'Ce type de contenu ne peut pas être lu');
  }
});

module.exports = { extract };
