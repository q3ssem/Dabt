// Mirror and places: judge a mosaic, remember a lit stone, again and again; then touch the stones in their order.
// The rules alone: no drawing, no sound, no words.
import { shuffle, inBox } from '../../engines/math/1.js';
const C = [215, 380], S = 300;
export { C, S };
export default {
  id: 'symspan', mode: 'run', max: 16, run: { rounds: 6 }, sayY: 560,
  create(_, api) {
    const { run, rnd, emit } = api;
    let seq, i, phase, t, mos, sym, wrongs, got, turn = { v: 0 }, limit, B = [{ x: 322, y: 762, w: 186, h: 70, t: api.word('mirror'), c: '#3f8a55', s: 23 }, { x: 108, y: 762, w: 186, h: 70, t: api.word('differs'), c: '#a8553a', s: 23 }], flash = 0, ans = 0;
    const cell = k => [C[0] - S / 2 + (k % 4 + .5) * S / 4, C[1] - S / 2 + ((k / 4 | 0) + .5) * S / 4];
    function mosaic() { const h = Array.from({ length: 18 }, () => [rnd() * 4 | 0, rnd() * 3 | 0]); sym = rnd() < .5; mos = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const m = x < 3 ? x : 5 - x; mos.push([...h[y * 3 + m]]); } if (!sym) { const n = run.lv > 4 ? 1 : 2; for (const k of shuffle([...Array(18).keys()], rnd).slice(0, n)) { const x = 3 + k % 3, y = k / 3 | 0, c = mos[y * 6 + x]; c[0] = (c[0] + 1 + (rnd() * 3 | 0)) % 4; } } mos.id = rnd(); phase = 'judge'; t = 0; limit = Math.max(1.7, 4.4 - run.lv * .2); }
    function next() { const n = Math.min(9, 2 + Math.ceil(run.lv * .6)); seq = []; while (seq.length < n) { const k = rnd() * 16 | 0; if (seq.at(-1) !== k && !seq.includes(k)) seq.push(k); } i = 0; wrongs = 0; got = []; api.hud(api.word('stones', n)); mosaic(); emit('lay'); api.wake(); }
    next();
    function judge(a) { if (phase !== 'judge') return; const ok = a === sym && a !== null; ans = ok ? 1 : -1; flash = 1; if (ok) emit('judged'); else { emit('no'); wrongs++; } phase = 'gap'; if (wrongs > 1) { phase = 'end'; api.say(api.word('twoWrong')); if (!run.mark(false, 1)) api.later(2200, next); return; } api.later(480, () => { phase = 'stone'; t = 0; const k = seq[i]; emit('stone', { i }); api.later(1050, () => { i++; if (i < seq.length) mosaic(); else { phase = 'recall'; t = 0; api.say(api.word('tapInOrder'), 1500); } }); }); }
    return {
      /* what the look may see */
      get phase() { return phase; }, get t() { return t; }, get flash() { return flash; }, get mos() { return mos; }, get ans() { return ans; }, cell, get seq() { return seq; }, get i() { return i; }, get got() { return got; }, get limit() { return limit; }, B,
      idle: true,
      multi: false,
      down(x, y) { if (phase === 'judge') { B.forEach((b, k) => { if (inBox(x, y, b, 8)) { b.down = 1; judge(k === 0); } }); return; } if (phase !== 'recall') return; const a = Math.floor((x - C[0] + S / 2) / (S / 4)), b = Math.floor((y - C[1] + S / 2) / (S / 4)); if (a < 0 || b < 0 || a > 3 || b > 3) return; const k = b * 4 + a; if (got.includes(k)) return; got.push(k); const ok = seq[got.length - 1] === k; emit('touch', { got }); api.buzz(6); if (!ok) { phase = 'end'; if (!run.mark(false)) api.later(2800, next); } else if (got.length === seq.length) { phase = 'end'; got.forEach(k => emit('spark', { cell, k })); if (!run.mark(true)) api.later(1400, next); } },
      up() { B.forEach(b => { b.down = 0; }); },
      probe() { if (phase === 'judge' && t > .3) return { tap: [B[sym ? 0 : 1].x, B[sym ? 0 : 1].y] }; if (phase === 'recall') return { tap: cell(seq[got.length]), rest: 60 }; return null; },
      step(dt) { if (!api.paused) t += dt; flash = Math.max(0, flash - dt * 1.7); if (phase === 'judge' && t > limit) judge(null); const m = phase === 'judge' || phase === 'gap'; }
    };
  }
};
