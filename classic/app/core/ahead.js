// Bringing files before they are asked for, so that a game opens at once. It works while nothing else does, and stands still while a game is played.
import { store } from './store.js';
const BOX = 'mind:files', done = new Set(), line = []; let app = null, going = 0, still = false, kept = null, tell = null; const quiet = f => (self.requestIdleCallback || (g => setTimeout(g, 200)))(f, { timeout: 1500 });
const list = u => Object.keys(app.files).filter(p => p.startsWith(u + '/')).sort((a, b) => a.endsWith('index.html') - b.endsWith('index.html') || /\.(js|css|json)$/.test(b) - /\.(js|css|json)$/.test(a));
/** what this phone already keeps, by the marks of the files */
async function look() { try { const box = await caches.open(BOX); kept = new Set((await box.keys()).map(q => q.url.split('/__/')[1])); } catch { kept = null; } return kept; }
/** a file is only worth fetching once the keeper stands between this page and the network and has its list; on the very first visit that takes a moment */
const ruled = async () => { if (self !== top || !('serviceWorker' in navigator)) return; const sw = navigator.serviceWorker; for (let i = 0; i < 40; i++) { try { if (sw.controller && await (await caches.open('mind:meta')).match(new URL('./now', location.href).href.split('#')[0])) return; } catch { return; } await new Promise(r => setTimeout(r, 400)); } };
const has = p => done.has(p) || !!kept?.has(app.files[p]);
async function run() { while (line.length && going < (tell ? 8 : 4) && !(still && !line[0].now)) { const o = line.shift(); if (has(o.p)) { o.end?.(true); continue; } going++; fetch(o.p, { priority: o.now ? 'high' : 'low' }).then(r => r.ok && r.arrayBuffer()).then(b => { if (b) done.add(o.p); o.end?.(!!b); }, () => o.end?.(false)).finally(() => { going--; run(); }); } }
const add = (ps, now) => { const l = ps.filter(p => !has(p) && !line.some(o => o.p === p)).map(p => ({ p, now })); now ? line.unshift(...l) : line.push(...l); run(); };
export const ahead = {
  /** the page is up: engines first, then the games the player is most likely to open */
  async begin(a, ids) { app = a; await ruled(); await look(); if (navigator.connection?.saveData) return; quiet(() => { add(Object.keys(app.files).filter(p => p.endsWith('/logo.webp'))); add(list('engines').filter(p => !p.includes('/more/'))); for (const id of ids) add(list('games/' + id)); }); },
  /** a finger is on a game: by the time it lifts, the game is on its way */
  touch(g) { if (app) add(list(`${g.beta ? 'beta' : 'games'}/${g.id}`), true); },
  hold(v) { still = v; if (!v) run(); },
  /** can this page keep things for the days without a network? */
  get keeps() { return self === top && 'serviceWorker' in navigator && !!navigator.serviceWorker.controller; },
  async state() { await look(); const g = app.games.filter(g => list('games/' + g.id).every(p => kept?.has(app.files[p]))); return { games: g.length, of: app.games.length, kb: g.reduce((n, g) => n + g.kb, 0), all: app.kb }; },
  /** everything, with its progress. each: (part from 0 to 1) → */
  async all(each) { if (tell) return; let n = 0, bad = 0; const ps = Object.keys(app.files).sort((a, b) => a.endsWith('/index.html') - b.endsWith('/index.html')); await look(); const todo = ps.filter(p => !kept?.has(app.files[p])); n = ps.length - todo.length; tell = each; tell?.(n / ps.length); try { await navigator.storage?.persist?.(); } catch {} await new Promise(ok => { if (!todo.length) return ok(); let left = todo.length; for (const p of todo) line.push({ p, end: v => { n++; if (!v) bad++; tell?.(n / ps.length); if (!--left) ok(); } }); run(); }); tell = null; store.write('all', !bad); return { bad }; },
  stop() { tell = null; line.length = 0; }, get busy() { return !!tell; }, has
};
