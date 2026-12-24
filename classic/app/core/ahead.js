// Bringing files before they are asked for, so that a game opens at once. It works while nothing else does, and stands still while a game is played.
import { store } from './store.js';
const BOX = 'mind:files', done = new Set(), line = []; let app = null, going = 0, still = false, kept = null, tell = null; const quiet = f => (self.requestIdleCallback || (g => setTimeout(g, 200)))(f, { timeout: 1500 });
/** where nothing can be kept on the phone (a page inside another page), pictures and sounds stay in this page's own memory and the games take them from here */
const mem = self !== top || !('serviceWorker' in navigator), MEDIA = /\.(webp|png|mp3|ogg|wav)$/, held = new Map(), flying = new Map(), cuts = new Map(); let deaf = false;
/* a file is here only when its last byte is. A request that has gone silent, while nothing else is moving either, is let go: otherwise the same dead request would be handed to every new try */
const SILENT = 8000, alive = new Set(); let beat = 0, pulse = null; self.__bytes = 0;
const moved = () => { beat = performance.now(); self.__bytes++; pulse?.(); }, watch = cut => { const t0 = performance.now(); let t = 0; const look = () => { const left = SILENT - (performance.now() - Math.max(t0, beat)); if (left <= 0) return cut.abort(); t = setTimeout(look, left + 20); }; alive.add(cut); look(); return () => { alive.delete(cut); clearTimeout(t); }; };
const whole = async (r, blob) => { if (!r.body?.getReader) return blob ? r.blob() : r.arrayBuffer(); const g = r.body.getReader(), parts = []; for (let q; !(q = await g.read()).done;) { moved(); if (blob) parts.push(q.value); } return blob ? new Blob(parts, { type: r.headers.get('content-type') || '' }) : true; };
const bring = (p, now, safe) => { let f = flying.get(p); if (!f) { const cut = new AbortController(), rest = watch(cut); if (!safe) cuts.set(p, cut); f = fetch(p, { priority: now ? 'high' : 'low', signal: cut.signal }).then(r => { if (mem && /no-store/.test(r.headers.get('cache-control') || '')) deaf = true; moved(); return r.ok ? whole(r, mem && MEDIA.test(p)) : null; }).then(b => { if (!b) return null; done.add(p); moved(); if (b instanceof Blob) held.set(p, URL.createObjectURL(b)); return held.get(p) || true; }, () => null).finally(() => { rest(); flying.delete(p); cuts.delete(p); }); flying.set(p, f); } return f; };
const root = new URL('./', location.href).href.split(/[?#]/)[0];
/** a game asks for one of its files: its place in memory, a promise of it, or nothing when the game should fetch it itself */
self.__held = u => { if (!mem || !app) return null; u = u.split(/[?#]/)[0]; if (!u.startsWith(root)) return null; const p = decodeURIComponent(u.slice(root.length)); return held.get(p) || (MEDIA.test(p) && app.files[p] ? bring(p, true).then(v => typeof v === 'string' ? v : null) : null); };
/** the picture of the other hour, day or night, can wait */
const other = p => self.document.documentElement.dataset.t === 'night' ? /_day[^/]*\.webp$/.test(p) || !!app.files[p.replace(/\.webp$/, '-n.webp')] : /(-n|_night[^/]*)\.webp$/.test(p);
const rank = p => /\/logo\.webp$/.test(p) ? -1 : /index\.html$/.test(p) ? 0 : !MEDIA.test(p) ? 1 : /\/cover/.test(p) ? 2 : /(day|night|bg|sheet)(-n)?\.webp$/.test(p) ? 3 : 4, soon = u => list(u).filter(p => !other(p)).sort((a, b) => rank(a) - rank(b));
const list = u => Object.keys(app.files).filter(p => p.startsWith(u + '/')).sort((a, b) => a.endsWith('index.html') - b.endsWith('index.html') || /\.(js|css|json)$/.test(b) - /\.(js|css|json)$/.test(a));
/** what this phone already keeps, by the marks of the files */
async function look() { try { const box = await caches.open(BOX); kept = new Set((await box.keys()).map(q => q.url.split('/__/')[1])); } catch { kept = null; } return kept; }
/** a file is only worth fetching once the keeper stands between this page and the network and has its list; on the very first visit that takes a moment */
const ruled = async () => { if (self !== top || !('serviceWorker' in navigator)) return; const sw = navigator.serviceWorker; for (let i = 0; i < 40; i++) { try { if (sw.controller && await (await caches.open('mind:meta')).match(new URL('./now', location.href).href.split('#')[0])) return; } catch { return; } await new Promise(r => setTimeout(r, 400)); } };
const has = p => done.has(p) || !!kept?.has(app.files[p]);
async function run() { while (line.length && going < (tell ? 8 : 4) && !(still && !line[0].now)) { const o = line.shift(); if (has(o.p)) { o.end?.(true); continue; } if (deaf && !o.end && !MEDIA.test(o.p)) continue; going++; bring(o.p, o.now, !!o.end).then(v => { if (!v && !o.end && !o.again) { o.again = 1; line.push(o); } o.end?.(!!v); }).finally(() => { going--; run(); }); } }
const add = (ps, now) => { const l = ps.filter(p => !has(p) && !line.some(o => o.p === p)).map(p => ({ p, now })); now ? line.unshift(...l) : line.push(...l); run(); };
if (!mem) navigator.serviceWorker.addEventListener('message', e => { if (e.data?.moved) moved(); });
export const ahead = {
  /** the page is up: engines first, then the games the player is most likely to open */
  async begin(a, ids) { app = a; await ruled(); await look(); if (navigator.connection?.saveData) return; quiet(() => { add(Object.keys(app.files).filter(p => p.endsWith('/logo.webp'))); add(list('engines').filter(p => !p.includes('/more/'))); for (const id of ids) add((mem ? soon : list)('games/' + id));
    /* then what every puzzle shows first, and, where nothing is kept, the boards of all but the heaviest. On a phone that keeps them they come with the first opening: a first visit should not eat the player's data */
    const all = app.games.filter(g => app.worlds.find(w => w.id === g.world)?.part === 'puzzles'), code = g => soon('games/' + g.id).filter(p => rank(p) < 3); for (const g of all) add(code(g)); for (const g of app.games) add(code(g)); if (mem) for (const g of all.sort((a, b) => a.kb - b.kb)) if (g.kb < 3200) add(soon('games/' + g.id)); }); },
  /** a finger is on a game: by the time it lifts, the game is on its way */
  touch(g) { if (app) add((mem ? soon : list)(`${g.beta ? 'beta' : 'games'}/${g.id}`), true); },
  /** all that a game needs at this hour, before its door opens. each: (part from 0 to 1). Gives how many could not come */
  async need(g, each) {
    if (!app) return 0; if (!mem) await look(); const want = soon(`${g.beta ? 'beta' : 'games'}/${g.id}`).filter(p => !(g.later && p.includes('/' + g.later)) && !(deaf && !MEDIA.test(p))), lack = want.filter(p => !has(p)); let n = want.length - lack.length, bad = 0; const say = pulse = () => each(n / (want.length || 1)); say(); // every byte that comes is a sign of life, not only every file
    const hand = async () => { for (let p; p = lack.shift();) { if (!await bring(p, true, true) && !await bring(p, true, true) && !/\.mp3$/.test(p)) bad++; ++n; say(); } }; await Promise.all(Array.from({ length: 6 }, hand)); if (pulse === say) pulse = null; return bad;
  },
  hold(v, own) { still = v; if (v) for (const [p, c] of cuts) if (!p.startsWith(own + '/') && !p.startsWith('engines/')) c.abort(); if (!v) { if (performance.now() - beat > SILENT / 2) for (const c of alive) c.abort(); run(); } }, // a room closed on a silent line: the next opening starts with new requests
  /** can this page keep things for the days without a network? */
  get keeps() { return self === top && 'serviceWorker' in navigator && !!navigator.serviceWorker.controller; },
  async state() { await look(); const g = app.games.filter(g => list('games/' + g.id).every(p => kept?.has(app.files[p]))); return { games: g.length, of: app.games.length, kb: g.reduce((n, g) => n + g.kb, 0), all: app.kb }; },
  /** everything, with its progress. each: (part from 0 to 1) → */
  async all(each) { if (tell) return; let n = 0, bad = 0; const ps = Object.keys(app.files).sort((a, b) => a.endsWith('/index.html') - b.endsWith('/index.html')); await look(); const todo = ps.filter(p => !kept?.has(app.files[p])); n = ps.length - todo.length; tell = each; tell?.(n / ps.length); try { await navigator.storage?.persist?.(); } catch {} await new Promise(ok => { if (!todo.length) return ok(); let left = todo.length; for (const p of todo) line.push({ p, end: v => { n++; if (!v) bad++; tell?.(n / ps.length); if (!--left) ok(); } }); run(); }); tell = null; store.write('all', !bad); return { bad }; },
  stop() { tell = null; line.length = 0; }, get busy() { return !!tell; }, has
};
