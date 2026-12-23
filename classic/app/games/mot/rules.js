// The rules alone: which boats to keep in mind, how they sail and knock, what counts as right. No drawing, no sound, no words.
import { clamp, inBox, near } from '../../engines/math/1.js';
const A = [44, 236, 386, 716];
export default {
  id: 'mot', mode: 'run', max: 26, run: { rounds: 10 }, sayY: 70,
  create(_, api) {
    const { run, rnd, emit } = api, W = { boats: [], phase: '', t: 0, n: 0, k: 0, small: 1, fog: null, body: { r: 66, tall: 1.25 }, done: { x: 215, y: 822, w: 170, h: 52, on: false, down: 0 } };
    let spd, dur, show, gust, blown;
    /* fast from the first round; later more boats, gusts of wind, and a bank of mist to follow them through */
    function next() {
      const L = run.lv; W.k = Math.min(6, 2 + ((L + 1) / 4 | 0)); W.n = Math.min(13, W.k * 2 + 1 + (L / 6 | 0)); W.small = W.n > 11 ? .74 : W.n > 8 ? .84 : 1; spd = Math.min(285, 104 + L * 8); dur = Math.min(9, 5 + L * .16); show = Math.max(1.4, 2.3 - L * .045); gust = L >= 7 ? 1.4 + rnd() * 1.5 : 1e9; blown = 0; W.fog = L >= 11 ? { x: -150, v: 860 / dur } : null; const B = W.boats = [];
      for (let i = 0; i < W.n; i++) { let q, c = 0; do q = { x: A[0] + rnd() * (A[2] - A[0]), y: A[1] + rnd() * (A[3] - A[1]) }; while (B.some(b => Math.hypot(b.x - q.x, (b.y - q.y) * 1.05) < 88 * W.small) && c++ < 500); q.a = rnd() * 7; q.w = 0; q.vx = q.vy = 0; q.f = q.fd = rnd() < .5 ? 1 : -1; q.h = 0; q.ph = rnd() * 7; q.s = .84 + rnd() * .32; q.hot = i < W.k; q.wk = []; B.push(q); }
      W.phase = 'show'; W.t = 0; api.hud(api.word('count', W.k, W.n)); api.wake();
    }
    /* each boat has weight: the wind pushes, the water holds, hulls knock and part */
    function sail(dt) {
      const B = W.boats, sc = W.small, wind = W.t > gust && W.t < gust + 1.3 ? 1.55 : 1, on = W.phase === 'go' ? 1 : 0, D = 74 * sc; if (on && W.t > gust && !blown) { blown = 1; emit('gust'); }
      for (const b of B) { b.w += ((rnd() - .5) * 26 - b.w * 2.2) * dt; b.a += b.w * dt; let ax = 0, ay = 0; const m = 46; if (b.x < A[0] + m) ax += (A[0] + m - b.x) / m; if (b.x > A[2] - m) ax -= (b.x - A[2] + m) / m; if (b.y < A[1] + m) ay += (A[1] + m - b.y) / m; if (b.y > A[3] - m) ay -= (b.y - A[3] + m) / m; for (const o of B) if (o !== b) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < D * 1.25) { const z = (D * 1.25 - d) / D; ax += dx / d * z; ay += dy / d * z; } } if (ax || ay) { const c = Math.cos(b.a) + ax * dt * 9, s = Math.sin(b.a) + ay * dt * 9; b.a = Math.atan2(s, c); } const V = spd * b.s * wind * on, e = 1 - Math.exp(-dt * (on ? 3.6 : 5)); b.vx += (Math.cos(b.a) * V - b.vx) * e; b.vy += (Math.sin(b.a) * V - b.vy) * e; }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy * W.body.tall) || 1, r = W.body.r * sc; if (d >= r) continue; const nx = dx / d, ny = dy / d, u = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny, o = (r - d) / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o; if (u > 0) { p.vx -= u * nx; p.vy -= u * ny; q.vx += u * nx; q.vy += u * ny; p.a = Math.atan2(p.vy, p.vx); q.a = Math.atan2(q.vy, q.vx); p.k = q.k = Math.min(1, u / 160); if (u > 40) emit('knock', { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, hard: u }); } }
      for (const b of B) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < A[0] - 6 || b.x > A[2] + 6) { b.x = clamp(b.x, A[0] - 6, A[2] + 6); b.vx *= -.7; b.a = Math.atan2(b.vy, b.vx); } if (b.y < A[1] - 6 || b.y > A[3] + 6) { b.y = clamp(b.y, A[1] - 6, A[3] + 6); b.vy *= -.7; b.a = Math.atan2(b.vy, b.vx); } const v = Math.hypot(b.vx, b.vy); if (Math.abs(b.vx) > 34 && Math.sign(b.vx) !== b.fd) b.fd = Math.sign(b.vx); b.f += (b.fd - b.f) * (1 - Math.exp(-dt * 13)); b.h += (clamp(b.vx * .00075 + b.w * .05, -.2, .2) - b.h) * (1 - Math.exp(-dt * 6)); b.k = Math.max(0, (b.k || 0) - dt * 3); b.wt = (b.wt || 0) + dt; if (b.wt > .045) { b.wt = 0; if (v > 24) b.wk.push([b.x - b.vx * .05, b.y + 31 * sc, v]); else b.wk.shift(); if (b.wk.length > 13) b.wk.shift(); } }
    }
    const chosen = () => W.boats.filter(b => b.pick);
    function judge() { const pk = chosen(); if (!pk.length) return; const ok = pk.length === W.k && pk.every(b => b.hot); W.phase = 'end'; if (ok) emit('right', pk); if (!run.mark(ok)) api.later(ok ? 1300 : 2400, next); }
    return Object.assign(W, {
      begin: next,
      down(x, y) { if (inBox(x, y, W.done)) { W.done.down = 1; return; } if (W.phase !== 'pick') return; const b = near(W.boats, x, y, 52 * W.small + 6); if (!b) return; if (!b.pick && chosen().length >= W.k) return api.say('only', 1100, W.k); b.pick = !b.pick; b.pop = 1; emit('touch'); api.buzz(6); },
      up(x, y) { if (W.done.down) { W.done.down = 0; if (inBox(x, y, W.done, 16) && W.phase === 'pick') judge(); } },
      step(dt, paused) {
        if (!paused) W.t += dt; if (W.phase === 'show' && W.t > show) { W.phase = 'go'; W.t = 0; emit('sail'); } if (W.phase === 'go' && W.t > dur) { W.phase = 'pick'; api.say('pick', 1500); emit('halt'); }
        if (!paused) { sail(dt); if (W.fog && W.phase === 'go') W.fog.x += W.fog.v * dt; } W.picked = chosen().length; W.done.on = W.phase === 'pick' && W.picked > 0;
        for (const b of W.boats) b.pop = Math.max(0, (b.pop || 0) - dt * 4);
      },
      probe() { if (W.phase !== 'pick') return null; const b = W.boats.find(b => b.hot && !b.pick); return b ? { tap: [b.x, b.y] } : { tap: [W.done.x, W.done.y] }; }
    });
  }
};
