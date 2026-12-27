// Keeps the app on the phone. Only changed files are fetched, a new version waits until the app is opened again, and if anything fails the old one stays.
const BOX = 'mind:files', META = 'mind:meta', base = new URL('./', self.location).href, key = h => `${base}__/${h}`;
let nowIs; /* the list is long: it is read once, not for every file */
const meta = async (n, v) => { if (n === 'now') { if (v === undefined) return nowIs ||= await metaOf(n); nowIs = undefined; const r = await metaOf(n, v); nowIs = v || undefined; return r; } return metaOf(n, v); };
const metaOf = async (n, v) => { const c = await caches.open(META); if (v === undefined) { const r = await c.match(base + n); return r ? r.json() : null; } if (v === null) return c.delete(base + n); return c.put(base + n, new Response(JSON.stringify(v))); };
const hash = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(v => v.toString(16).padStart(2, '0')).join('').slice(0, 12);
/** fetch one file and keep it under its own hash; a file that is not what the list says is refused */
const flying = new Map(), bring = (path, want) => { const k = path + want; if (!flying.has(k)) flying.set(k, fetchOne(path, want).finally(() => flying.delete(k))); return flying.get(k); };
/** while the bytes come the page is told, once a second at most; a request silent for eight seconds, with nothing else moving, is let go so that the next try is a new one */
const SILENT = 8000; let beat = 0, told = 0; const moved = () => { beat = performance.now(); if (beat - told < 1000) return; told = beat; self.clients.matchAll({ type: 'window' }).then(l => l.forEach(c => c.postMessage({ moved: true }))); };
async function pull(url, anew) {
  const cut = new AbortController(), t0 = performance.now(); let t = 0; const look = () => { const left = SILENT - (performance.now() - Math.max(t0, beat)); if (left <= 0) return cut.abort(); t = setTimeout(look, left + 20); }; look();
  try { const r = await fetch(url, { cache: anew ? 'reload' : 'default', signal: cut.signal }); if (!r.ok) throw Error(url); moved(); if (!r.body?.getReader) return [r, await r.arrayBuffer()]; const g = r.body.getReader(), parts = []; for (let q; !(q = await g.read()).done;) { moved(); parts.push(q.value); } return [r, await new Blob(parts).arrayBuffer()]; } finally { clearTimeout(t); }
}
async function fetchOne(path, want) { const box = await caches.open(BOX); if (want && await box.match(key(want))) return; let [r, b] = await pull(base + path), h = await hash(b); /* what the page has just brought is taken as it is; only when it is not the file of the list is it asked for again */ if (want && h !== want) { [r, b] = await pull(base + path, true); h = await hash(b); } if (want && h !== want) throw Error('تغيّر أثناء التنزيل ' + path); await box.put(key(h), new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } })); return h; }
/* a long story comes in parts: each is a thing of its own, brought whole when the player reaches it */
const partOf = p => p.match(/^(?:games|beta)\/[^/]+\/parts\/[^/]+/)?.[0], unit = p => partOf(p) || (p.startsWith('games/') || p.startsWith('beta/') ? p.split('/').slice(0, 2).join('/') : p.startsWith('engines/') ? 'engines' : 'core');
let busy = null; const tell = m => self.clients.matchAll({ type: 'window' }).then(l => l.forEach(c => c.postMessage(m)));
/** what this phone must bring for a list: [path, hash, bytes] of the core, the engines and the games it already keeps; of every game, once the player has asked for them all */
async function lacking(next) { const has = new Set(await meta('has') || []), whole = await meta('whole'), box = await caches.open(BOX), there = new Set((await box.keys()).map(q => q.url)); return Object.entries(next.files).map(([p, h], i) => [p, h, next.sizes?.[i] || 0]).filter(([p, h]) => { const u = unit(p); return p !== 'core/art/app-512.png' && (whole && !partOf(p) || u === 'core' || u === 'engines' || has.has(u)) && !there.has(key(h)); }); }
/** the page of updates asks: look (is there a new version, how big), get (bring it), turn (use it now) */
const ANSWER = {
  async look() { const now = await meta('now'), r = await fetch(base + 'app.json', { cache: 'no-store' }); if (!r.ok) throw Error('app.json'); const next = await r.json(); if (!now || now.build === next.build) return { same: true, ver: next.ver }; const l = await lacking(next); return { ver: next.ver, news: next.news || [], n: l.length, bytes: l.reduce((a, q) => a + q[2], 0), ready: (await meta('next'))?.build === next.build }; },
  async whole() { await meta('whole', true); return { done: true }; },
  async get() { await refresh(); return { ready: !!await meta('next') }; },
  async turn() { const l = (await self.clients.matchAll({ type: 'window' })).filter(c => c.frameType === 'top-level'); if (l.length > 1) return { many: true }; await turn(); return { done: true }; }
};
self.addEventListener('message', e => { const f = ANSWER[e.data?.ask], p = e.ports[0]; if (f && p) e.waitUntil(f().then(v => p.postMessage(v), () => p.postMessage({ bad: true }))); });
/** look for a new list; bring what changed of the things this phone already keeps; only then let it wait for the next opening */
const refresh = () => busy ||= (async () => {
  const r = await fetch(base + 'app.json', { cache: 'no-store' }); if (!r.ok) return false; const next = await r.json(), now = await meta('now'); if (now?.build === next.build) { await meta('next', null); return false; }
  const list = await lacking(next), of = list.reduce((n, q) => n + q[2], 0); let got = 0; const line = [...list]; await Promise.all(Array.from({ length: 5 }, async () => { for (let q; q = line.shift();) { try { await bring(q[0], q[1]); } catch (e) { line.length = 0; throw e; } got += q[2]; tell({ got, of }); } })); await meta(now ? 'next' : 'now', next); return !!now;
})().finally(() => { busy = null; });
/** a new opening: the waiting version steps in, and files nobody lists any more leave */
async function turn() { const next = await meta('next'); if (!next) return; await meta('now', next); await meta('next', null); const box = await caches.open(BOX), live = new Set(Object.values(next.files).map(key)); for (const q of await box.keys()) if (!live.has(q.url)) await box.delete(q); }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(refresh().catch(() => {})); });
self.addEventListener('activate', e => { nowIs = undefined; e.waitUntil(self.clients.claim()); });
async function serve(e, path) {
  const now = await meta('now'), h = now?.files[path]; if (path === 'app.json') return now ? new Response(JSON.stringify(now), { headers: { 'content-type': 'application/json' } }) : fetch(e.request);
  if (!h) return fetch(e.request); const u = unit(path); if (path === u + '/index.html' && (e.request.mode === 'navigate' || e.request.destination === 'iframe') || partOf(path) && /\/art\/.*\.webp$|\/look-[a-z]+\.js$/.test(path)) { const has = await meta('has') || []; if (!has.includes(u)) { has.push(u); await meta('has', has); e.waitUntil((async () => { const l = Object.entries(now.files).filter(([p]) => unit(p) === u); await Promise.all(Array.from({ length: 3 }, async () => { for (let q; q = l.shift();) await bring(...q).catch(() => {}); })); })()); } }
  const box = await caches.open(BOX), kept = await box.match(key(h)); if (kept) return kept; try { await bring(path, h); } catch { return fetch(e.request); } return await box.match(key(h));
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(base)) return; let path = decodeURIComponent(new URL(e.request.url).pathname.slice(new URL(base).pathname.length)); if (path === '') path = 'index.html';
  if (path === 'switch.json') return e.respondWith(fetch(e.request).catch(() => new Response('{"off":{}}', { headers: { 'content-type': 'application/json' } })));
  if (e.request.mode === 'navigate' && path === 'index.html') return e.respondWith((async () => { const open = (await self.clients.matchAll({ type: 'window' })).filter(c => c.id !== e.clientId && c.id !== e.resultingClientId && c.frameType === 'top-level').length; if (open < 2) await turn(); e.waitUntil(refresh().then(async f => { if (f) for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ fresh: true }); }).catch(() => {})); return serve(e, path); })());
  e.respondWith(serve(e, path));
});
