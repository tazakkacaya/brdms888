// BRDMS guestbook API. Static pages are served from ./dist; this Worker only answers /api/*.
//
//   GET  /api/guestbook                    approved messages, newest first
//   POST /api/guestbook                    { name, message, website?, company? }  -> stored as pending (max 5 per IP per 10 min)
//   GET  /api/admin/guestbook              all messages (needs Authorization: Bearer <ADMIN_TOKEN>)
//   POST /api/admin/guestbook/:id/approve  approve one message
//   DELETE /api/admin/guestbook/:id        delete one message
//   POST /api/visit                        count this visitor (once per IP per day), return total + countries

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
};
const MAX_BODY = 8 * 1024; // bytes; a 500-char message is far below this

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SECURITY_HEADERS, ...extra },
  });

const ipHashOf = (request) => sha256(`brdms888:${request.headers.get('cf-connecting-ip') ?? 'unknown'}`);

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// constant-time compare, so the token cannot be guessed byte by byte from response timing
function sameToken(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function listApproved(env) {
  const { results } = await env.DB.prepare(
    "SELECT id, name, message, website, created_at FROM messages WHERE status = 'approved' ORDER BY created_at DESC LIMIT 200",
  ).all();
  return json({ messages: results });
}

async function create(request, env) {
  // Only JSON from this site. A cross-site page cannot send a JSON POST without a CORS preflight,
  // which this API never approves, so other sites cannot post into the guestbook.
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return json({ error: 'Format tidak didukung.' }, 415);
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'Asal permintaan tidak diizinkan.' }, 403);
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return json({ error: 'Pesan terlalu panjang.' }, 413);
  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return json({ error: 'Pesan terlalu panjang.' }, 413);
    body = JSON.parse(text);
    if (!body || typeof body !== 'object') throw new Error('not an object');
  } catch {
    return json({ error: 'Format pesan tidak terbaca.' }, 400);
  }
  // honeypot: real people never fill the hidden "company" field
  if (clean(body.company, 100)) return json({ ok: true }, 201);

  const name = clean(body.name ?? body.nickname, 40);
  const message = clean(body.message, 500);
  let website = clean(body.website, 200);
  if (!name || !message) return json({ error: 'Nickname dan message wajib diisi.' }, 400);
  if (website) {
    try {
      const u = new URL(website.startsWith('http') ? website : `https://${website}`);
      website = ['http:', 'https:'].includes(u.protocol) ? u.href : '';
    } catch {
      website = '';
    }
  }

  const ipHash = await ipHashOf(request);
  const recent = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM messages WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%fZ','now','-10 minutes')",
  ).bind(ipHash).first();
  if ((recent?.n ?? 0) >= 5) return json({ error: 'Terlalu banyak pesan. Coba lagi beberapa menit lagi.' }, 429);

  await env.DB.prepare('INSERT INTO messages (name, message, website, ip_hash) VALUES (?, ?, ?, ?)')
    .bind(name, message, website || null, ipHash)
    .run();
  return json({ ok: true }, 201);
}

async function admin(request, env, path) {
  if (!env.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN belum diset di Cloudflare.' }, 503);
  const ipHash = await ipHashOf(request);
  const fails = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM auth_failures WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%fZ','now','-15 minutes')",
  ).bind(ipHash).first();
  if ((fails?.n ?? 0) >= 10) return json({ error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' }, 429);
  const auth = request.headers.get('authorization') ?? '';
  const token = /^Bearer\s+/i.test(auth) ? auth.replace(/^Bearer\s+/i, '') : '';
  if (!sameToken(token, env.ADMIN_TOKEN)) {
    await env.DB.prepare('INSERT INTO auth_failures (ip_hash) VALUES (?)').bind(ipHash).run();
    return json({ error: 'Token salah.' }, 401);
  }

  if (path === '/api/admin/guestbook' && request.method === 'GET') {
    const { results } = await env.DB.prepare(
      'SELECT id, name, message, website, status, created_at FROM messages ORDER BY created_at DESC LIMIT 500',
    ).all();
    return json({ messages: results });
  }
  const m = path.match(/^\/api\/admin\/guestbook\/(\d+)(\/approve)?$/);
  if (m && request.method === 'POST' && m[2]) {
    await env.DB.prepare("UPDATE messages SET status = 'approved' WHERE id = ?").bind(Number(m[1])).run();
    return json({ ok: true });
  }
  if (m && request.method === 'DELETE' && !m[2]) {
    await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(Number(m[1])).run();
    return json({ ok: true });
  }
  return json({ error: 'Not found' }, 404);
}

async function visit(request, env) {
  const origin = request.headers.get('origin');
  const fromSite = origin === new URL(request.url).origin;
  const bot = /bot|crawl|spider|headless|preview|curl|wget|python/i.test(request.headers.get('user-agent') ?? 'bot');
  if (fromSite && !bot) {
    const day = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10); // day in WIB
    const hash = await sha256(`${day}:${await ipHashOf(request)}`);
    const seen = await env.DB.prepare('INSERT OR IGNORE INTO visit_seen (day, ip_hash) VALUES (?, ?)').bind(day, hash).run();
    if (seen.meta.changes) {
      const code = request.cf?.country;
      const country = /^[A-Z]{2}$/.test(code ?? '') && code !== 'XX' ? code : '??';
      await env.DB.batch([
        env.DB.prepare('INSERT INTO visit_countries (country, n) VALUES (?, 1) ON CONFLICT(country) DO UPDATE SET n = n + 1').bind(country),
        env.DB.prepare('DELETE FROM visit_seen WHERE day < ?').bind(day),
      ]);
    }
  }
  const { results } = await env.DB.prepare('SELECT country, n FROM visit_countries ORDER BY n DESC, country').all();
  return json({
    total: results.reduce((sum, r) => sum + r.n, 0),
    countries: results.filter((r) => r.country !== '??').slice(0, 9),
  });
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname.replace(/\/+$/, '');
    try {
      if (path === '/api/guestbook') {
        if (request.method === 'GET') return await listApproved(env);
        if (request.method === 'POST') return await create(request, env);
        return json({ error: 'Method not allowed' }, 405, { allow: 'GET, POST' });
      }
      if (path === '/api/visit') {
        if (request.method === 'POST') return await visit(request, env);
        return json({ error: 'Method not allowed' }, 405, { allow: 'POST' });
      }
      if (path.startsWith('/api/admin/')) return await admin(request, env, path);
      if (path.startsWith('/api/')) return json({ error: 'Not found' }, 404);
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error('guestbook error', err);
      return json({ error: 'Server lagi error. Coba lagi nanti.' }, 500);
    }
  },
};
