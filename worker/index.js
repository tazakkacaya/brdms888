// BRDMS guestbook API. Static pages are served from ./dist; this Worker only answers /api/*.
//
//   GET  /api/guestbook                    approved messages, newest first
//   POST /api/guestbook                    { name, message, website?, company? }  -> stored as pending (max 5 per IP per 10 min)
//   GET  /api/admin/guestbook              all messages (needs Authorization: Bearer <ADMIN_TOKEN>)
//   POST /api/admin/guestbook/:id/approve  approve one message
//   DELETE /api/admin/guestbook/:id        delete one message

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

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
  let body;
  try {
    body = request.headers.get('content-type')?.includes('application/json') ? await request.json() : Object.fromEntries(await request.formData());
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

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const ipHash = await sha256(`brdms888:${ip}`);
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
  const token = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!sameToken(token, env.ADMIN_TOKEN)) return json({ error: 'Token salah.' }, 401);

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

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname.replace(/\/+$/, '');
    try {
      if (path === '/api/guestbook') {
        if (request.method === 'GET') return await listApproved(env);
        if (request.method === 'POST') return await create(request, env);
        return json({ error: 'Method not allowed' }, 405, { allow: 'GET, POST' });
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
