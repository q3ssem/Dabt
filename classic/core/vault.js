// One safe for each game, with its version and the copy before it. The core does not know what is inside.
import { store } from './store.js';
const key = c => `${c.beta ? 'beta:' : ''}save:${c.id}`, fresh = new Set(), at = (o, p) => p.split('.').reduce((v, k) => v?.[k], o);
const label = (c, d) => { const l = c.label; if (!l || !d) return ''; if (l.count) { const n = Object.keys(d[l.count] || {}).length; return n ? `${n} من ${l.of}` : ''; } return d[l.level] ? `المستوى ${d[l.level]}` : ''; };
export const vault = {
  get(c) { const s = store.read(key(c)); return s && typeof s === 'object' ? s : null; },
  /** the first save after a game opens puts the last good one aside */
  put(c, data, label) { const k = key(c), s = store.read(k); if (s && !fresh.has(k)) store.write(k + '~', s); fresh.add(k); return store.write(k, { v: c.save, data, label: label || '', at: Date.now() }); },
  opened(c) { fresh.delete(key(c)); },
  before(c) { return store.read(key(c) + '~'); },
  /** back to the copy before; the present one takes its place, so that this too can be undone */
  back(c) { const k = key(c), a = store.read(k), b = store.read(k + '~'); if (!b) return false; store.write(k, b); a && store.write(k + '~', a); return true; },
  /** what the game gets: a newer shape is copied aside before the game changes it; an older game gets the shape it knows */
  open(c) { const k = key(c), s = this.get(c); if (!s) return null; if (s.v < c.save) store.write(`${k}~v${s.v}`, s); if (s.v > c.save) { const o = store.read(`${k}~v${c.save}`); return o ? o : null; } return s; },
  /** progress made before the app had folders is read once, by the paths written on the game's card */
  adopt(c) { if (this.get(c) || c.beta) return; for (const f of c.from || []) { const o = store.old(f.key); if (!o || f.when && Object.entries(f.when).some(([p, v]) => at(o, p) !== v)) continue; const d = {}; for (const [k, p] of Object.entries(f.take)) { const v = at(o, p); if (v !== undefined && v !== null) d[k] = v; } if (Object.keys(d).length) { store.write(key(c), { v: 1, data: d, label: label(c, d), at: Date.now(), from: f.key }); return; } } },
  /** the whole progress in one text, and back again. A game that is not here now keeps its place until it returns */
  all() { const o = {}; for (const k of store.keys('save:')) if (!k.includes('~')) o[k.slice(5)] = store.read(k); return o; },
  fill(o) { let n = 0; for (const [id, s] of Object.entries(o)) { if (!/^[a-z0-9]+$/.test(id) || !s || typeof s !== 'object' || s.data === undefined) continue; const k = 'save:' + id, now = store.read(k); if (now) store.write(k + '~', now); store.write(k, s); n++; } return n; }
};
