// Flying numbers: balloons drift, each shows its number once; when they stop, touch them in order.
// The rules alone: no drawing, no sound, no words.
import { clamp, near } from '../../engines/math/1.js';
const A = [54, 196, 376, 640];
export default {
  id: 'juggle', mode: 'run', max: 24, run: { rounds: 10 }, sayY: 80,
  create(_, api) {
    const { run, rnd, emit } = api;
    let B, phase, t, order, k, down = 0, gap;
    function next() { const L = run.lv, n = Math.min(9, 3 + Math.ceil(L * .5)), c0 = rnd() * 6 | 0; const S = new Set(); while (S.size < n) S.add(L < 3 ? 1 + (rnd() * 9 | 0) : 1 + (rnd() * (L < 8 ? 40 : 99) | 0)); const V = [...S]; B = []; for (let i = 0; i < n; i++) { let q, c = 0; do q = { x: A[0] + rnd() * (A[2] - A[0]), y: A[1] + 60 + rnd() * (A[3] - A[1] - 60) }; while (B.some(b => Math.hypot(b.x - q.x, (b.y - q.y) * .8) < 104 - n * 2.4) && c++ < 500); B.push({ ...q, v: V[i], a: rnd() * 7, w: 0, ph: rnd() * 7, c: L < 2 ? (c0 + i) % 6 : L < 6 ? (c0 + i % 2) % 6 : c0, done: 0 }); } down = L > 3 && rnd() < .4; order = B.slice().sort((a, b) => down ? b.v - a.v : a.v - b.v); gap = Math.max(.48, 1.02 - L * .03); phase = 'fly'; t = -.9; k = 0; api.hud(''); api.wake(); }
    next();
    const T = () => B.length * gap + 1.4 + Math.min(3, run.lv * .15);
    return {
      /* what the look may see */
      get B() { return B; }, get phase() { return phase; }, get down() { return down; },
      idle: true,
      down(x, y) { if (phase !== 'tap') return; const b = near(B.filter(b => !b.done), x, y + 6, 58); if (!b) return; const ok = order[k] === b; b.done = ok ? 1 : -1; b.pop = 1; k++; if (!ok) { phase = 'end'; if (!run.mark(false)) api.later(2800, next); return; } emit('hit', { k }); api.buzz(6); emit('spark', { b }); if (k === B.length) { phase = 'end'; if (!run.mark(true)) api.later(1300, next); } },
      probe() { if (phase !== 'tap') return null; const b = order[k]; return { tap: [b.x, b.y - 14], rest: 60 }; },
      step(dt, paused, now) { if (!api.paused) t += dt; if (phase === 'fly' && t > T()) { phase = 'tap'; api.hud(down ? api.word('fromBig') : api.word('fromSmall')); emit('begin'); } const v = phase === 'fly' ? clamp(Math.min(1, (T() - t) * 1.4), 0, 1) : 0; const sp = 56 + Math.min(130, run.lv * 7); if (v > 0 && !api.paused) for (const b of B) { b.w += ((rnd() - .5) * 6 - b.w * 1.2) * dt; b.a += b.w * dt; let fx = 0, fy = 0; for (const o of B) if (o !== b) { const dx = b.x - o.x, dy = (b.y - o.y) * .8, d = Math.hypot(dx, dy) || 1; if (d < 100) { fx += dx / d * (100 - d) * .06; fy += dy / d * (100 - d) * .06; } } if (b.x < A[0] + 20) fx++; if (b.x > A[2] - 20) fx--; if (b.y < A[1] + 50) fy++; if (b.y > A[3] - 20) fy--; if (fx || fy) b.a = Math.atan2(Math.sin(b.a) + fy * dt * 5, Math.cos(b.a) + fx * dt * 5); b.x = clamp(b.x + Math.cos(b.a) * sp * v * dt, A[0] - 6, A[2] + 6); b.y = clamp(b.y + Math.sin(b.a) * sp * v * dt, A[1] + 30, A[3]); } B.forEach((b, i) => { b.pop = Math.max(0, (b.pop || 0) - dt * 4); const y = b.y + (api.calm ? 0 : Math.sin(now / 700 + b.ph) * 3); const q = (t - i * gap) / gap; const on = phase === 'fly' && q > 0 && q < .86; if (on && !b.s) { b.s = 1; emit('show', { i }); } b.Y = y; b.on = on ? Math.min(1, q * 8, (.86 - q) * 8) : phase === 'end' || b.done ? 1 : 0; }); }
    };
  }
};
