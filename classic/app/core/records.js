// What is measured and what broke. Both stay on this phone until the owner takes them out.
import { store } from './store.js';
const MAX = 20, BOXES = 4, M = store.read('measure', {}), F = store.read('faults', []);
const of = id => M[id] ||= { opens: 0, ms: [], plays: 0, secs: 0, good: 0, bad: 0, looks: {}, quits: {}, stages: {}, lv: [], frames: [0, 0], broken: 0 }, keep = () => store.write('measure', M), last = (a, n) => a.splice(0, Math.max(0, a.length - n));
store.spare(() => { for (const f of F) delete f.box; store.write('faults', F); });
export const measure = {
  all: () => M, get: id => M[id],
  /** near: its files were already on the phone */
  open(id, ms, near) { const m = of(id); m.opens++; m.ms.push(ms); last(m.ms, 12); const t = M['~'] ||= { near: [], far: [] }; (near ? t.near : t.far).push(ms); last(t.near, 40); last(t.far, 40); keep(); },
  result(id, v) { const m = of(id); m.plays++; m.secs = Math.round(m.secs + (v.secs || 0)); m.good += v.good || 0; m.bad += v.bad || 0; if (v.look) m.looks[v.look] = (m.looks[v.look] || 0) + 1; if (v.lv) { m.lv.push([Math.floor(Date.now() / 6e4), v.lv, v.rt || 0]); last(m.lv, 40); } if (v.stage !== undefined) { const s = m.stages[v.stage] ||= { n: 0, secs: v.secs, best: null }; s.n++; s.secs = Math.min(s.secs, v.secs); const b = v.stars ?? v.moves; if (b != null) s.best = v.stars != null ? Math.max(s.best ?? 0, b) : Math.min(s.best ?? b, b); } keep(); },
  note(id, name, v) { if (name === 'quit') { const m = of(id); m.quits[v.at] = (m.quits[v.at] || 0) + 1; m.secs = Math.round(m.secs + (v.secs || 0)); keep(); } },
  pace(id, p) { if (!p?.frames) return; const m = of(id); m.frames[0] += p.frames; m.frames[1] += p.slow; keep(); },
  slowness: m => m.frames[0] ? m.frames[1] / m.frames[0] : 0, median: a => a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : 0
};
export const faults = {
  all: () => F, of: id => F.filter(f => f.id === id),
  /** what broke, in which version, on which phone, what came before it, and later how it was mended */
  add(card, e, build, quiet) { const f = { no: (F[0]?.no || 0) + 1, id: card.id, name: card.name, ver: card.ver, build, at: new Date().toISOString(), phone: navigator.userAgent, view: [innerWidth, innerHeight, devicePixelRatio], kind: e.kind, text: e.text, stack: e.stack, sec: e.sec, box: e.box || null, state: quiet ? 'trial' : 'new' }; F.unshift(f); F.length = Math.min(F.length, MAX); F.filter(x => x.box).slice(BOXES).forEach(x => delete x.box); store.write('faults', F); of(card.id).broken++; keep(); return f; },
  mark(no, state) { const f = F.find(f => f.no === no); if (f) { f.state = state; store.write('faults', F); } }, clear() { F.length = 0; store.write('faults', F); }
};
