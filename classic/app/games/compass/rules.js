// The compass: stand in one place, face another, and point at a third.
// The rules alone: no drawing, no sound, no words.
import { spring, shuffle, inBox, TAU } from '../../engines/math/1.js';
const LANDS = ['tower', 'palm', 'dome', 'tent', 'well', 'boat', 'mill', 'home'];
const C = [215, 672, 104], M = [215, 296, 356, 306], near = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export { C, M };
export default {
  id: 'compass', mode: 'run', max: 25, run: { rounds: 10 }, sayY: 64,
  create(_, api) {
    const { run, rnd, emit } = api;
    let L, A, B, D, want, ang = -Math.PI / 2, nd = { v: -Math.PI / 2 }, phase, t0, look, drag = 0, shut = { v: 0 }, showT = 0, ok = 0, btn = { x: 215, y: 826, w: 170, h: 52, t: api.word('fix') }, ground, bad = 0;
    const tol = () => Math.max(10, 32 - run.lv * 1.4) * Math.PI / 180, dir = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
    function next(from) { const n = Math.min(8, 5 + (run.lv >> 1)); for (let tries = 0; ; tries++) { L = []; for (const k of shuffle(LANDS, rnd).slice(0, n)) { let q, c = 0; do q = { k, x: M[0] - 138 + rnd() * 276, y: M[1] - 108 + rnd() * 212 }; while (L.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 78 - n * 1.6) && c++ < 200); L.push(q); } [A, B, D] = shuffle(L, rnd); want = near(dir(A, D) - dir(A, B), 0); const front = Math.abs(dir(A, B) + Math.PI / 2); if ((run.lv < 2 || front > .9) && Math.hypot(A.x - D.x, A.y - D.y) > 75 && Math.abs(want) > .3 || tries > 60) break; } look = run.lv < 3 ? 0 : Math.max(1.9, 6 - run.lv * .22); phase = 'ask'; t0 = 0; showT = 0; ang = -Math.PI / 2; api.wake(); }
    next();
    function fix() { if (phase !== 'ask') return; phase = 'show'; ok = Math.abs(near(ang + Math.PI / 2, want)) < tol(); emit('fix'); if (ok) emit('spark', { want }); const over = run.mark(ok); if (!over) api.later(ok ? 1500 : 2600, next); }
    const set = (x, y) => { ang = Math.atan2(y - C[1], x - C[0]); const s = Math.round(ang / (Math.PI / 18)); if (s !== set.s) { set.s = s; emit('turn'); } };
    return {
      /* what the look may see */
      get phase() { return phase; }, get A() { return A; }, get B() { return B; }, get showT() { return showT; }, get D() { return D; }, get ok() { return ok; }, get L() { return L; }, shut, get want() { return want; }, tol, nd, btn, get drag() { return drag; },
      idle: true,
      down(x, y) { if (inBox(x, y, btn)) { btn.down = 1; return; } if (phase === 'ask' && Math.hypot(x - C[0], y - C[1]) < 140) { drag = 1; set(x, y); } },
      move(x, y) { if (drag) set(x, y); },
      up(x, y) { drag = 0; if (btn.down) { btn.down = 0; if (inBox(x, y, btn, 16)) fix(); } },
      probe() { if (phase !== 'ask') return null; const a = want - Math.PI / 2; if (Math.abs(near(ang, a)) > .05) return { drag: [[C[0] + Math.cos(ang) * 80, C[1] + Math.sin(ang) * 80], [C[0] + Math.cos(a) * 80, C[1] + Math.sin(a) * 80]], n: 5 }; return { tap: [btn.x, btn.y] }; },
      step(dt) { if (!api.paused) t0 += dt; const hide = phase === 'ask' && look && t0 > look; if (hide && shut.v < .02 && !shut.on) { shut.on = 1; emit('cloth'); } if (!hide) shut.on = 0; spring(shut, hide ? 1 : 0, dt, 70, 14, api.calm); if (phase === 'show') showT = Math.min(1, showT + dt * 1.6); const d = near(ang, nd.v); nd.s = (nd.s || 0) + (d * 150 - (nd.s || 0) * 13) * dt; if (api.calm) nd.v = ang; else nd.v += nd.s * dt; btn.on = phase === 'ask'; }
    };
  }
};
