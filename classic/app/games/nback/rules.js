// Dual N-back: a thing shows in one of nine windows; was the place, or the thing, the same N steps ago?
// The rules alone: no drawing, no sound, no words.
import { clamp, shuffle, inBox } from '../../engines/math/1.js';
const SET = [{ k: 'bird', c: 'blue' }, { k: 'key', c: 'gold' }, { k: 'apple', c: 'red' }, { k: 'umbrella', c: 'plum' }, { k: 'pot', c: 'green' }, { k: 'bell' }, { k: 'fish', c: 'teal' }, { k: 'lantern' }];
export { SET };
export default {
  id: 'nback', mode: 'run', max: 9, run: { keep: 1 }, sayY: 560,
  create(_, api) {
    const { run, rnd, emit } = api;
    const N = run.lv, total = 20 + N, hits = 5 + (N > 2 ? 0 : 1), B = [{ x: 322, y: 764, w: 186, h: 76, t: api.word('place'), c: '#2f6f9a', s: 24 }, { x: 108, y: 764, w: 186, h: 76, t: api.word('thing'), c: '#a8553a', s: 24 }];
    let seq = [], i = -1, t = -1.6, got = [0, 0], score = { hit: 0, fa: 0, want: 0 }, fl = [0, 0], beat = Math.max(1.75, 2.4 - N * .08), ended = 0;
    { const sp = new Set(shuffle([...Array(total - N).keys()], rnd).slice(0, hits).map(k => k + N)), st = new Set(shuffle([...Array(total - N).keys()], rnd).slice(0, hits).map(k => k + N)); for (let k = 0; k < total; k++) { const o = seq[k - N], R = (n, a) => { let v; do v = rnd() * n | 0; while (o && v === a); return v; }; seq.push({ p: o && sp.has(k) ? o.p : R(9, o?.p), v: o && st.has(k) ? o.v : R(SET.length, o?.v) }); } }
    const is = (k, q) => k >= N && (q ? seq[k].v === seq[k - N].v : seq[k].p === seq[k - N].p);
    api.hud(api.word('before', N === 1 ? api.word('step1') : N === 2 ? api.word('step2') : N + (N < 11 ? api.word('steps') : api.word('step'))));
    function press(q) { if (i < 0 || i >= total || got[q]) return; got[q] = 1; const ok = is(i, q); fl[q] = ok ? 1 : -1; if (ok) { score.hit++; emit('hit', { q }); api.buzz(8); } else { score.fa++; emit('no'); } }
    function close() { for (const q of [0, 1]) if (is(i, q)) { score.want++; if (!got[q]) fl[q] = -.6; } }
    return {
      /* what the look may see */
      get i() { return i; }, total, seq, get t() { return t; }, beat, fl, B,
      idle: true,
      multi: true,
      down(x, y) { B.forEach((b, q) => { if (inBox(x, y, b, 8)) { b.down = 1; press(q); } }); },
      up() { B.forEach(b => { b.down = 0; }); },
      probe() { if (i < 0 || ended || t < .3) return null; const q = [0, 1].find(q => is(i, q) && !got[q]); return q === undefined ? null : { tap: [B[q].x, B[q].y], rest: 20 }; },
      step(dt) { if (!api.paused && !ended) { t += dt; if (t >= beat || i < 0 && t >= 0) { if (i >= 0) close(); i++; t = 0; got = [0, 0]; if (i >= total) { ended = 1; const q = clamp((score.hit - score.fa * .5) / Math.max(1, score.want), 0, 1), lv = q >= .8 ? Math.min(9, N + 1) : q < .5 ? Math.max(1, N - 1) : N; run.good = score.hit; run.bad = score.want - score.hit; run.finish({ lv, wait: 700, title: lv > N ? api.word('levelUp') : lv < N ? api.word('levelDown') : api.word('levelSame'), text: api.word('tally', score.hit, score.want, !score.fa ? api.word('noFalse') : score.fa === 1 ? api.word('oneFalse') : score.fa === 2 ? api.word('twoFalse') : api.word('falseN', score.fa)) }); } else { const s = seq[i]; emit('show', { s }); } } } B.forEach((b, k) => { const f = fl[k]; fl[k] = f > 0 ? Math.max(0, f - dt * 1.6) : Math.min(0, f + dt * 1.6); }); }
    };
  }
};
