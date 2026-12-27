// A glance: keep your eyes in the middle; shapes flash around the ring; two of them were the same.
// The rules alone: no drawing, no sound, no words.
import { shuffle, TAU } from '../../engines/math/1.js';
const SHAPES = ['circle', 'square', 'tri', 'star', 'moon', 'drop', 'cross', 'hex'];
const C = [215, 456], R = 152, W8 = Array.from({ length: 8 }, (_, i) => [C[0] + Math.cos(i * TAU / 8 - Math.PI / 2) * R, C[1] + Math.sin(i * TAU / 8 - Math.PI / 2) * R]);
export { C, R, W8 };
export default {
  id: 'glance', mode: 'run', max: 28, run: { rounds: 14, ups: 2 }, sayY: 640,
  create(_, api) {
    const { run, rnd, emit } = api;
    /* a phone draws in frames, so a shape is shown for whole ones: counted in sixtieths, each from the frame it came on. A time that falls between two frames would show one shape twice as long as the next */
    const F = 1 / 60, SLACK = F / 4;
    let fl, phase, t, show, gap, pick, pair, i;
    function next() { const L = run.lv, n = Math.min(8, 5 + (L >> 2)); show = Math.max(2, Math.round(24 * .88 ** L)) * F; gap = Math.max(4, Math.round(12 - L * .36)) * F; const pos = shuffle([...Array(8).keys()], rnd).slice(0, n), one = rnd() * 6 | 0, mono = L > 4, pool = shuffle(SHAPES, rnd).slice(0, n - 1); const S = pool.map((k, j) => ({ k, c: mono ? one : (one + j) % 6 })); fl = [S[0], ...S]; pair = [pos[0], pos[1]]; fl = shuffle(fl.map((s, j) => ({ ...s, p: pos[j] })), rnd); if (fl.findIndex(f => f.p === pair[0]) + 1 === fl.findIndex(f => f.p === pair[1]) && n > 4) fl = shuffle(fl, rnd); phase = 'fix'; t = 0; i = -1; pick = []; api.wake(); }
    next();
    let cur, mask;
    return {
      /* what the look may see */
      get cur() { return cur; }, get fl() { return fl; }, get phase() { return phase; }, get mask() { return mask; }, get pick() { return pick; }, get pair() { return pair; }, get t() { return t; },
      idle: true,
      down(x, y) { if (phase !== 'tap') return; const k = W8.findIndex(([a, b]) => Math.hypot(x - a, y - b) < 54); if (k < 0) return; if (pick.includes(k)) { pick = []; return emit('tap'); } pick.push(k); emit('tap'); api.buzz(5); if (pick.length === 2) { phase = 'end'; const ok = pick.every(p => pair.includes(p)); if (ok) run.rt(t); if (ok) for (const p of pair) emit('spark', { p }); if (!run.mark(ok)) api.later(ok ? 900 : 2200, next); } },
      probe() { if (phase !== 'tap') return null; const p = pair.find(p => !pick.includes(p)); return p === undefined ? null : { tap: W8[p], rest: 40 }; },
      step(dt) { if (!api.paused) t += dt; if (phase === 'fix' && t > .8) { phase = 'flash'; t = 0; } cur = -1; mask = -1; if (phase === 'flash') { if (i < 0 || t >= show + gap - SLACK) { t = 0; if (++i < fl.length) emit('blink'); else phase = 'tap'; } if (phase === 'flash') { if (t < show - SLACK) cur = i; else if (t < show + .1 - SLACK) mask = i; } } }
    };
  }
};
