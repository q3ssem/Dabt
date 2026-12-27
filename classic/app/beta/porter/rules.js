// The porter's book: loads come down on the carts one after another, and each new one takes the place of the old. Give every cart back its last.
// The rules alone: no drawing, no sound, no words.
import { clamp, shuffle } from '../../engines/math/1.js';
import { KINDS } from '../../engines/things/1.js';
/* one thing changes with each level: first the number of loads, then the time each is seen, then a fourth cart */
const LOADS = [7, 8, 9, 10, 11, 12], TIMES = [1600, 1500, 1400, 1300, 1200, 1100, 1000, 950];
export const LADDER = [...LOADS.map(n => ({ carts: 3, n, ms: TIMES[0] })), ...TIMES.slice(1).map(ms => ({ carts: 3, n: 12, ms })), { carts: 4, n: 12, ms: 950 }];
export const step = lv => LADDER[clamp(lv, 1, LADDER.length) - 1];
/* two that are easily taken for each other never meet in one round */
const TWINS = [['compass', 'watch'], ['apple', 'pomegranate']], LATE = 4, TRAY = 6;
/** one round, whole, before it begins: which cart each load goes to, the loads, the last of every cart, the tray. The same dice give the same round */
export function deal(lv, rnd) {
  const { carts, n, ms } = step(lv); let to, last;
  /* the carts are drawn by lot, and the lot is drawn again until some cart has been left alone for the last four loads: nothing else about the order tells which */
  do { to = Array.from({ length: n }, () => rnd() * carts | 0); last = Array.from({ length: carts }, (_, c) => to.lastIndexOf(c)); } while (last.includes(-1) || Math.min(...last) >= n - LATE || to.some((c, i) => i > 1 && c === to[i - 1] && c === to[i - 2]));
  const out = TWINS.map(t => t[rnd() * 2 | 0]), things = shuffle(KINDS.filter(k => !out.includes(k)), rnd).slice(0, n), answer = last.map(i => things[i]), old = things.filter(k => !answer.includes(k));
  return { carts, n, ms, to, things, last, answer, tray: shuffle([...answer, ...shuffle(old, rnd).slice(0, TRAY - carts)], rnd) };
}
/** how many loads were shown after the last one of cart c */
export const age = (d, c) => d.n - 1 - d.last[c];
/* where things stand on the stage of 430 by 932 */
export const CART_Y = 392, cartX = (c, of) => of === 4 ? 59 + c * 104 : 79 + c * 136;
export const SLOT = i => [76 + i % 3 * 104, 612 + (i / 3 | 0) * 100], ROPE = [382, 592], PULL = 46;
export default {
  id: 'porter', mode: 'run', max: LADDER.length, run: { rounds: 10 }, sayY: 92, trial: false,
  create(_, api) {
    const { run, rnd, emit } = api, trial = this.trial;
    let d, phase, t, i, put, hand, rope, pull, ok, back, lesson = !!api.first;
    function next() { d = deal(run.lv, rnd); phase = 'wait'; t = 0; i = -1; put = Array(d.carts).fill(null); hand = back = null; rope = 0; pull = null; ok = null; api.hud(''); emit('fresh'); api.wake(); }
    next();
    const X = c => cartX(c, d.carts), full = () => put.every(v => v !== null), slotOf = k => d.tray.indexOf(k);
    const over = (x, y) => { let b = -1, m = d.carts === 4 ? 56 : 70; if (y < 250 || y > 500) return b; for (let c = 0; c < d.carts; c++) { const q = Math.abs(x - X(c)); if (q < m) { m = q; b = c; } } return b; };
    function deliver() { phase = 'end'; t = 0; lesson = false; ok = put.map((k, c) => k === d.answer[c]); const all = ok.every(Boolean); emit('open', { all }); api.later(700, () => { const over = run.mark(all); if (!all && trial) emit('late', { ages: ok.flatMap((v, c) => v ? [] : [age(d, c)]) }); if (!over) api.later(all ? 1500 : 3600, next); }); }
    return {
      /* what the look may see */
      get d() { return d; }, get phase() { return phase; }, get t() { return t; }, get i() { return i; }, get put() { return put; }, get hand() { return hand; }, get back() { return back; }, get rope() { return rope; }, get ok() { return ok; }, get ready() { return phase === 'ask' && full(); }, get over() { return hand ? over(hand.x, hand.y) : -1; }, X, age: c => age(d, c), trial,
      /** the first round of all: a finger shows how, until the rope is pulled once */ get lesson() { return lesson && phase === 'ask' && !hand && !pull && t > .8; }, idle: true,
      probe() { if (phase !== 'ask' || hand || pull) return null; const c = put.findIndex((k, c) => k !== d.answer[c]); if (c >= 0) { const [x, y] = SLOT(slotOf(d.answer[c])); return { drag: [[x, y], [X(c), CART_Y + 26]] }; } return { drag: [ROPE, [ROPE[0], ROPE[1] + 90]] }; },
      down(x, y) {
        if (phase !== 'ask' || hand) return;
        if (Math.abs(x - ROPE[0]) < 44 && y > ROPE[1] - 120 && y < ROPE[1] + 56) { if (full()) { pull = { y }; emit('grab'); } else { emit('no'); api.say('fill'); } return; }
        const take = (k, from) => { hand = { k, from, x, y: y - 26, tx: x, ty: y - 26 }; back = null; emit('take'); api.buzz(5); };
        for (let s = 0; s < d.tray.length; s++) { const [a, b] = SLOT(s), k = d.tray[s]; if (Math.abs(x - a) < 50 && Math.abs(y - b) < 48 && !put.includes(k)) return take(k, -1); }
        const c = y > 330 && y < 470 ? over(x, y) : -1; if (c >= 0 && put[c]) { const k = put[c]; put[c] = null; take(k, c); }
      },
      move(x, y) { if (hand) { hand.tx = x; hand.ty = y - 26; } if (pull) rope = clamp((y - pull.y) / PULL, 0, 1.25); },
      up(x, y, cancel) {
        if (pull) { const go = rope >= 1 && !cancel; pull = null; if (go) { emit('rope'); api.buzz(12); deliver(); } return; }
        if (!hand) return; const h = hand; hand = null; const c = cancel ? -1 : over(x, y - 26);
        /* onto a cart; what lay there goes where this one came from: to the other cart, or home to the tray */
        if (c >= 0) { const was = put[c]; put[c] = h.k; if (was && h.from >= 0) put[h.from] = was; emit('set', { c }); return; }
        if (cancel && h.from >= 0) { put[h.from] = h.k; return; }
        const [a, b] = SLOT(slotOf(h.k)); back = { k: h.k, x: h.x, y: h.y, tx: a, ty: b, t: 0 }; emit('back');
      },
      step(dt) {
        if (api.paused) return; t += dt;
        if (phase === 'wait' && t > 1) { phase = 'show'; t = 0; i = 0; emit('fall', { c: d.to[0] }); }
        else if (phase === 'show' && t >= d.ms / 1000) { t -= d.ms / 1000; if (++i >= d.n) { phase = 'rest'; t = 0; } else emit('fall', { c: d.to[i] }); }
        else if (phase === 'rest' && t > .6) { phase = 'ask'; t = 0; api.hud(api.word('ask')); emit('tray'); }
        const k = api.calm ? 1 : Math.min(1, dt * 20); if (hand) { hand.x += (hand.tx - hand.x) * k; hand.y += (hand.ty - hand.y) * k; }
        if (back) { back.t += dt / .22; if (back.t >= 1 || api.calm) back = null; } if (!pull && rope && phase === 'ask') rope = Math.max(0, rope - dt * 5);
      }
    };
  }
};
