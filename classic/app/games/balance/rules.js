// The rules alone: weights, hooks, the heavy beam and when it lies level. No drawing, no sound, no words.
import { clamp, near, trail, spring } from '../../engines/math/1.js';
import stages from './stages.js';
export const PIVOT = [215, 278], SMALL = 34;
export default {
  id: 'balance', mode: 'stages', stages, sayY: 80,
  create(st, api) {
    const { emit, rnd } = api, hooks = []; for (let d = -st.arm; d <= st.arm; d++) if (d) hooks.push({ m: 0, d, fix: st.fix.find(f => f[0] === d)?.[1], sub: st.sub?.d === d }); if (st.sub) for (let d = -st.sub.arm; d <= st.sub.arm; d++) if (d) hooks.push({ m: 1, d, fix: st.sub.fix.find(f => f[0] === d)?.[1] });
    const a = { v: 0 }, b = { v: 0 }, S = Math.min(54, 180 / st.arm), size = w => (st.arm > 4 ? 32 : 38) + Math.min(14, w * 1.3), W = { st, hooks, a, b, S, size, box: [], hand: null, over: null, won: 0, moves: 0, off: 0, offSmall: 0 };
    let log, hints, still = 0, groan = 0;
    const rack = () => { const B = W.box, f = B.length, w = Math.min(74, 392 / f); B.forEach((q, i) => { if (!q.h) { q.tx = 215 + ((f - 1) / 2 - i) * w; q.ty = 790 - size(q.w) / 2 + 14; } }); };
    function start() { W.box = st.box.map((w, i) => ({ w, i, h: null, x: 0, y: 0, tx: 0, ty: 0, r: 0, lock: 0 })); rack(); W.box.forEach(q => { q.x = q.tx; q.y = q.ty; }); log = []; hints = 0; still = 0; W.won = 0; W.hand = null; W.moves = 0; api.wake(); }
    const on = h => W.box.find(q => q.h === h), wt = h => h.fix ?? on(h)?.w ?? 0, low = hooks.filter(h => h.m), high = hooks.filter(h => !h.m), sum1 = () => low.reduce((s, h) => s + wt(h), 0), t1 = () => low.reduce((s, h) => s + wt(h) * h.d, 0), t0 = () => high.reduce((s, h) => s + (h.sub ? sum1() : wt(h)) * h.d, 0);
    /** where a hook is now, and how long its rope */
    const pos = W.pos = h => { if (!h.m) return [PIVOT[0] + Math.cos(a.v) * h.d * S, PIVOT[1] + 15 * Math.cos(a.v) + Math.sin(a.v) * h.d * S]; const [X, Y] = pos(hooks.find(q => q.sub)); return [X + Math.cos(b.v) * h.d * SMALL, Y + 104 + Math.sin(b.v) * h.d * SMALL]; }, rope = W.rope = h => h.m ? 24 + (h.d & 1) * 40 : h.sub ? 98 : 30 + (Math.abs(h.d) % 2) * 46;
    const free = h => h.fix === undefined && !h.sub && (!on(h) || on(h) === W.hand); start();
    return Object.assign(W, {
      start,
      probe() { if (W.won || W.hand) return null; for (let i = 0; i < W.box.length; i++) { const [m, d] = st.sol[i], h = hooks.find(h => h.m === m && h.d === d); if (W.box[i].h !== h) { const [x, y] = pos(h); return { drag: [[W.box[i].x, W.box[i].y], [x, y + rope(h) + 44]], rest: 350 }; } } return null; },
      undo() { if (W.won || !log.length) return emit('no'); const [q, h] = log.pop(); q.h = h; rack(); emit('back'); still = 0; },
      hint() { if (W.won) return; const B = W.box, q = B.find((q, i) => !q.lock && !(q.h && q.h.m === st.sol[i][0] && q.h.d === st.sol[i][1])) || B.find(q => !q.lock); if (!q) return; hints++; const [m, d] = st.sol[q.i], h = hooks.find(h => h.m === m && h.d === d), o = on(h); if (o && o !== q) o.h = null; q.h = h; q.lock = 1; log = []; rack(); emit('placed'); api.say('hint', undefined, hints); },
      down(x, y) { if (W.won) return; const q = near(W.box, x, y, 44); if (!q || q.lock) return q?.lock && emit('no'); W.hand = q; q.from = q.h; q.h = null; q.tx = x; q.ty = y - 26; emit('lift'); api.buzz(5); },
      move(x, y) { const q = W.hand; if (!q) return; q.tx = x; q.ty = y - 26; W.over = near(hooks.filter(free), q.tx, q.ty, 62, h => { const [X, Y] = pos(h); return [X, Y + rope(h) + 16]; }); },
      up() { const q = W.hand, o = W.over; if (!q) return; W.hand = null; if (o) { q.h = o; if (o !== q.from) { log.push([q, q.from]); W.moves++; } a.s = (a.s || 0) + Math.sign(o.d) * (o.m ? 0 : .05 + q.w * .012); emit('hang'); api.buzz(8); } else { if (q.from) { log.push([q, q.from]); W.moves++; } emit('drop'); } W.over = null; still = 0; rack(); },
      step(dt) {
        const T0 = W.off = t0(), T1 = W.offSmall = st.sub ? t1() : 0, calm = api.calm; spring(a, clamp(T0 * .021, -.3, .3), dt, 9.5, 2.9, calm); if (st.sub) spring(b, clamp(T1 * .035, -.32, .32), dt, 17, 3.6, calm);
        groan -= dt; if (groan < 0 && Math.abs(a.s || 0) > .07 && !calm) { groan = .34 + rnd() * .3; emit('groan', { force: Math.min(1, Math.abs(a.s) * 3), pitch: rnd() }); }
        if (W.box.every(q => q.h) && !W.hand && !T0 && !T1 && !W.won && Math.abs(a.v) < .03) { still += dt; if (still > .7) { W.won = 1; emit('level'); api.win(Math.max(1, 3 - hints)); } } else still = 0;
        for (const q of W.box) { if (q === W.hand) continue; if (q.h) { const [X, Y] = pos(q.h); q.tx = X; q.ty = Y + rope(q.h) + size(q.w) / 2 + 3; } trail(q, dt, q.h ? 22 : 12, calm); } if (W.hand) trail(W.hand, dt, 17, calm);
      }
    });
  }
};
