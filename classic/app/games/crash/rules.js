// The intruder: the stall is covered for a moment, and one thing more is standing on it.
// The rules alone: no drawing, no sound, no words.
import { spring, shuffle } from '../../engines/math/1.js';
import { hues, KINDS, same } from '../../engines/things/1.js';
const X0 = 34, X1 = 396, Y0 = 250, Y1 = 742;
export { Y0, Y1 };
export default {
  id: 'crash', mode: 'run', max: 22, run: { rounds: 12 }, sayY: 700,
  create(_, api) {
    const { run, rnd, emit } = api;
    let S, cols, rows, phase = 'look', t = 0, cov = { v: 0 }, extra, fail = null;
    const size = () => Math.min(88, (X1 - X0) / cols - 4, (Y1 - Y0) / rows - 20), at = s => [X0 + (s.p % cols + .5) * (X1 - X0) / cols, Y0 + ((s.p / cols | 0) + 1) * (Y1 - Y0) / rows - 12];
    const fresh = (av, twin) => { if (twin) for (const a of shuffle(av, rnd)) { const h = hues(a.k), c = h && shuffle(h, rnd).find(c => !av.some(b => b.k === a.k && b.c === c)); if (c) return { k: a.k, c }; } for (;;) { const k = KINDS[rnd() * KINDS.length | 0], h = hues(k), v = { k, c: h ? h[rnd() * h.length | 0] : undefined }; if (!av.some(a => same(a, v)) && (run.lv > 4 || !av.some(a => a.k === k))) return v; } };
    function next(keep) { const L = run.lv, n = Math.min(24, 4 + L); [cols, rows] = n < 6 ? [3, 2] : n < 9 ? [3, 3] : n < 12 ? [4, 3] : n < 16 ? [4, 4] : n < 20 ? [4, 5] : [5, 5]; const free = shuffle([...Array(cols * rows).keys()], rnd), had = keep ? S.map(s => s.v) : []; S = []; const base = shuffle(had, rnd).slice(0, n); while (base.length < n) base.push(fresh(base)); S = base.map(v => ({ v, p: free.pop() })); extra = null; fail = null; phase = 'look'; t = 0; api.hud(api.word('things', n)); api.wake(); }
    next();
    const look = () => Math.max(1.1, .9 + S.length * .24 - run.lv * .07);
    function cover() { phase = 'hid'; t = 0; emit('spark'); api.later(run.lv > 9 ? 1500 : 1000, () => { const v = S.map(s => s.v); extra = { v: fresh(v, run.lv > 2 && rnd() < .4 + run.lv * .02), new: 1 }; const all = [...S, extra]; if (run.lv > 3) { const f = shuffle([...Array(cols * rows).keys()], rnd); all.forEach(s => { s.p = f.pop(); }); } else extra.p = shuffle([...Array(cols * rows).keys()].filter(p => !S.some(s => s.p === p)), rnd)[0]; S = all; phase = 'find'; t = 0; emit('e2'); }); }
    return {
      /* what the look may see */
      size, get rows() { return rows; }, at, get phase() { return phase; }, get extra() { return extra; }, get fail() { return fail; }, get S() { return S; }, cov,
      idle: true,
      down(x, y) { if (phase === 'look' && t > .8 && y > 250 && y < 800) return cover(); if (phase !== 'find' || t < .3) return; const s = S.find(s => { const [X, Y] = at(s), h = (Y1 - Y0) / rows; return Math.abs(x - X) < (X1 - X0) / cols / 2 && y > Y - h + 12 && y < Y + 12; }); if (!s) return; phase = 'end'; const ok = s === extra; if (ok) { run.rt(t); const [X, Y] = at(s); s.pop = 1; emit('e3', { X, Y, size }); } else fail = s; if (!run.mark(ok)) api.later(ok ? 850 : 2300, () => next(true)); },
      probe() { if (phase === 'look') return t > 1 ? { tap: [215, 500] } : null; if (phase !== 'find' || t < .4) return null; const [x, y] = at(extra); return { tap: [x, y - size() / 2] }; },
      step(dt) { if (!api.paused) t += dt; if (phase === 'look' && t > look()) cover(); spring(cov, phase === 'hid' ? 1 : 0, dt, 90, 16, api.calm); for (const s of S) { s.pop = Math.max(0, (s.pop || 0) - dt * 2); } }
    };
  }
};
