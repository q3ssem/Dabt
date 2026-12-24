// One safe for each game, with its version and the copy before it. The core does not know what is inside.
import { store } from './store.js';
const key = c => `${c.beta ? 'beta:' : ''}save:${c.id}`, fresh = new Set(), at = (o, p) => p.split('.').reduce((v, k) => v?.[k], o);
const label = (c, d) => { const l = c.label; if (!l || !d) return ''; if (l.count) { const n = Object.keys(d[l.count] || {}).length; return n ? `${n} من ${l.of}` : ''; } return d[l.level] ? `المستوى ${d[l.level]}` : ''; };
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
/** the joined progress of one game, or null when the one that comes adds nothing */
const grow = (c, now, s) => {
  const l = c.label || {}, b = s.data, k = l.count || l.level; if (l.count ? !plain(b[k]) : k && !(b[k] >= 0)) return null; if (!now) return b; if (s.v < now.v) return null; /* from before the game was made anew */ const a = now.data;
  if (l.count) { if (now.v !== s.v || a.set !== b.set) return Object.keys(b[k]).length > Object.keys(a[k] || {}).length ? b : null; const more = Object.entries(b[k]).filter(([i]) => !(i in (a[k] || {}))); return more.length ? { ...b, ...a, [k]: { ...a[k], ...Object.fromEntries(more) } } : null; }
  return b[k] > (a[k] || 0) ? b : null;
};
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
  /** the whole progress, to take away */
  all() { const o = {}; for (const k of store.keys('save:')) if (!k.includes('~')) o[k.slice(5)] = store.read(k); return o; },
/** progress from another place joins what is here: finished stages add up, the higher level stays, and nothing here gets smaller. Gives the names of what grew, and the way back */
  join(o, cards) {
    const names = [], old = []; let full = false;
    for (const [id, s] of Object.entries(o)) {
      const c = cards.find(c => c.id === id); if (!/^[a-z0-9]+$/.test(id) || !c || !plain(s) || !plain(s.data) || !(s.v >= 1)) continue;
      const k = 'save:' + id, now = store.read(k), d = grow(c, now, s); if (!d) continue;
      old.push([k, now], [k + '~', store.read(k + '~')]); if (now) store.write(k + '~', now); full ||= !store.write(k, { v: d === s.data ? s.v : now.v, data: d, label: label(c, d), at: Date.now() }); names.push(c.name);
    }
    return { names, full, undo() { for (const [k, v] of old) v ? store.write(k, v) : store.drop(k); } };
  }
};
