// Keeps the app on the phone. Only changed files are fetched, a new version waits until the app is opened again, and if anything fails the old one stays.
const BOX = 'mind:files', META = 'mind:meta', base = new URL('./', self.location).href, key = h => `${base}__/${h}`;
const meta = async (n, v) => { const c = await caches.open(META); if (v === undefined) { const r = await c.match(base + n); return r ? r.json() : null; } if (v === null) return c.delete(base + n); return c.put(base + n, new Response(JSON.stringify(v))); };
const hash = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(v => v.toString(16).padStart(2, '0')).join('').slice(0, 12);
/** fetch one file and keep it under its own hash; a file that is not what the list says is refused */
async function bring(path, want) { const box = await caches.open(BOX); if (want && await box.match(key(want))) return; const r = await fetch(base + path, { cache: 'reload' }); if (!r.ok) throw Error(path); const b = await r.arrayBuffer(), h = await hash(b); if (want && h !== want) throw Error('تغيّر أثناء التنزيل ' + path); await box.put(key(h), new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } })); return h; }
const unit = p => p.startsWith('games/') || p.startsWith('beta/') ? p.split('/').slice(0, 2).join('/') : p.startsWith('engines/') ? 'engines' : 'core';
let busy = null;
/** look for a new list; bring what changed of the things this phone already keeps; only then let it wait for the next opening */
const refresh = () => busy ||= (async () => {
  const r = await fetch(base + 'app.json', { cache: 'no-store' }); if (!r.ok) return false; const next = await r.json(), now = await meta('now'), has = new Set(await meta('has') || []); if (now?.build === next.build) { await meta('next', null); return false; }
  const list = Object.entries(next.files).filter(([p]) => { const u = unit(p); return u === 'core' || u === 'engines' || has.has(u); }); for (const [p, h] of list) await bring(p, h); await meta(now ? 'next' : 'now', next); return !!now;
})().finally(() => { busy = null; });
/** a new opening: the waiting version steps in, and files nobody lists any more leave */
async function turn() { const next = await meta('next'); if (!next) return; await meta('now', next); await meta('next', null); const box = await caches.open(BOX), live = new Set(Object.values(next.files).map(key)); for (const q of await box.keys()) if (!live.has(q.url)) await box.delete(q); }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(refresh().catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function serve(e, path) {
  const now = await meta('now'), h = now?.files[path]; if (path === 'app.json') return now ? new Response(JSON.stringify(now), { headers: { 'content-type': 'application/json' } }) : fetch(e.request);
  if (!h) return fetch(e.request); const u = unit(path); if (path === u + '/index.html') { const has = await meta('has') || []; if (!has.includes(u)) { has.push(u); await meta('has', has); e.waitUntil((async () => { for (const [p, x] of Object.entries(now.files)) if (unit(p) === u) await bring(p, x).catch(() => {}); })()); } }
  const box = await caches.open(BOX), kept = await box.match(key(h)); if (kept) return kept; try { await bring(path, h); } catch { return fetch(e.request); } return await box.match(key(h));
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(base)) return; let path = decodeURIComponent(new URL(e.request.url).pathname.slice(new URL(base).pathname.length)); if (path === '') path = 'index.html';
  if (path === 'switch.json') return e.respondWith(fetch(e.request).catch(() => new Response('{"off":{}}', { headers: { 'content-type': 'application/json' } })));
  if (e.request.mode === 'navigate' && path === 'index.html') return e.respondWith((async () => { const open = (await self.clients.matchAll({ type: 'window' })).filter(c => c.id !== e.clientId && c.id !== e.resultingClientId && c.frameType === 'top-level').length; if (open < 2) await turn(); e.waitUntil(refresh().then(async f => { if (f) for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ fresh: true }); }).catch(() => {})); return serve(e, path); })());
  e.respondWith(serve(e, path));
});
self.addEventListener('message', e => { if (e.data === 'all') e.waitUntil((async () => { const now = await meta('now'); if (!now) return; const has = new Set(await meta('has') || []); for (const [p, h] of Object.entries(now.files)) { try { await bring(p, h); has.add(unit(p)); } catch {} } await meta('has', [...has]); e.source?.postMessage({ kept: true }); })()); });
