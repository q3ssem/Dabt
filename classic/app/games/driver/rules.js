// The watchful driver, seen from above: the place stands still and the car climbs a winding road from the foot of the screen to its top.
// One thumb keeps it on the road, the eyes hunt for one sign among many. Then the next place appears. Nothing slides under the player's eyes.
// The rules alone: no drawing, no sound, no words.
import { mix, clamp, near } from '../../engines/math/1.js';
const SHAPES = ['circle', 'square', 'tri', 'star', 'moon', 'drop', 'cross', 'hex'];
/* the car enters at FOOT and is through at HEAD; HALF is half the road; TURN is how much of the winding one place holds */
const FOOT = 985, HEAD = 205, HALF = 60, TURN = 4.7;
export { FOOT, HEAD, HALF };
export default {
  id: 'driver', mode: 'run', max: 30, sayY: 236, run: { secs: 75, first: 2, ups: 3 },
  create(_, api) {
    const { run, rnd, emit } = api;
    let y = 800, car = 215, want = 215, lean = 0, signs = [], nextS = 1.4, off = 0, steer = null, goal, since = 0, target = 0, fade = 0;
    const F = u => Math.sin(u * .9) * .55 + Math.sin(u * .43 + 1.3) * .75 + Math.sin(u * 1.7 + .6) * .22, amp = () => 42 + Math.min(32, run.lv * 2.4);
    /** a place: a piece of one endless winding road, so that where one ends the next begins */
    const place = (n, u, a) => { const b = amp(), P = { n, u, a, b }; P.x = Y => { const k = (FOOT - Y) / (FOOT - HEAD); return 215 + mix(a, b, clamp(k, 0, 1)) * F(u + k * TURN); }; return P; };
    let here = place(0, 0, amp()), next = place(1, TURN, here.b), old = null; car = want = here.x(y);
    const pick = () => ({ k: SHAPES[rnd() * Math.min(8, 4 + (run.lv >> 1)) | 0], c: rnd() * Math.min(6, 3 + (run.lv >> 2)) | 0 }), eq = (a, b) => a.k === b.k && a.c === b.c;
    const newGoal = () => { const o = goal; do goal = pick(); while (o && eq(o, goal)); since = 0; target = 1; };
    newGoal();
    const pace = () => (FOOT - HEAD) / TURN * .72 * (.46 + Math.min(.52, run.lv * .026)) * (run.over ? .5 : 1), stay = () => Math.max(.95, 2.55 - run.lv * .085);
    /** a free spot beside the road, clear of the other signs and of the car */
    function spot() { for (let i = 0; i < 24; i++) { const Y = 306 + rnd() * 440, s = rnd() < .5 ? -1 : 1, X = here.x(Y) + s * (HALF + 40 + rnd() * 34); if (X < 44 || X > 386 || Math.hypot(X - car, Y - y) < 96) continue; if ([-34, 0, 34].some(d => Math.abs(X - here.x(Y + d)) < HALF + 35)) continue; if (signs.some(q => Math.hypot(q.x - X, q.y - Y) < 92)) continue; return [X, Y]; } return null; }
    function spawn() { const at = (y - HEAD) / pace() > stay() + .15 && spot(); if (!at) { nextS = .12; return; } let q; if (rnd() < .46) q = { ...goal }; else do { q = pick(); if (rnd() < .55) rnd() < .5 ? q.k = goal.k : q.c = goal.c; } while (eq(q, goal)); signs.push({ ...q, x: at[0], y: at[1], at: performance.now(), t: .12, T: stay(), good: eq(q, goal) }); nextS = Math.max(.5, 1.45 - run.lv * .05) * (.7 + rnd() * .6); }
    return {
      /* what the look may see */
      get here() { return here; }, get next() { return next; }, get old() { return old; }, get fade() { return fade; }, get y() { return y; }, get car() { return car; }, get lean() { return lean; }, get out() { return Math.abs(car - here.x(y)) > HALF - 11; }, get signs() { return signs; }, get goal() { return goal; }, get target() { return target; },
      idle: true,
      multi: true,
      down(x, Y, id) { if (run.over) return; const q = near(signs.filter(q => !q.hit), x, Y, 50, q => [q.x, q.y]); if (q) { q.hit = 1; if (q.good) { run.rt((performance.now() - q.at) / 1000); emit('spark', { X: q.x, Y: q.y }); } else api.say(api.word('wrong'), 1200); run.mark(q.good); return; } if (steer === null) steer = { id, x, c: want }; },
      move(x, _, id) { if (steer?.id === id) want = clamp(steer.c + (x - steer.x) * 1.25, 20, 410); },
      up(x, _, id) { if (steer?.id === id) steer = null; },
      probe() { const q = signs.find(q => q.good && !q.hit && q.t > .3); if (q) return { tap: [q.x, q.y], rest: 10 }; const x = here.x(y - 16); return Math.abs(x - want) > 9 ? { drag: [[215, 860], [215 + (x - want) / 1.25, 860]], n: 3, hold: 0, rest: 4 } : null; },
      step(dt) {
        const stop = api.paused, o = car, v = pace(); fade = Math.max(0, fade - dt * 2.2); if (!fade) old = null;
        if (!stop) {
          if (!run.over) run.tick(dt); y -= dt * v; since += dt;
          if (y <= HEAD) { old = here; here = next; next = place(here.n + 1, here.u + TURN, here.b); y = FOOT; fade = 1; signs = []; emit('place'); }
          if (since > Math.max(8, 15 - run.lv * .4) && run.lv > 1 && !run.over) { newGoal(); signs.forEach(q => { q.good = false; }); api.say(api.word('newSign'), 1300); emit('bell'); }
          nextS -= dt; if (nextS <= 0 && !run.over) spawn();
          for (const q of signs) q.t += dt / q.T * (.35 + q.t * 1.1);
          for (const q of signs) if (q.t > .97 && !q.hit) { q.hit = 1; if (q.good && !run.over) { api.say(api.word('missed'), 1200); run.mark(false); } }
          signs = signs.filter(q => q.t < 1.1);
        }
        if (run.over) want = here.x(y - 20); car += (want - car) * Math.min(1, dt * 9);
        /* it looks where it goes: along the road, and to the side it is pulled to */
        const go = Math.atan((here.x(y - 26) - here.x(y + 26)) / 52) * .55 + clamp(dt ? (car - o) / dt / v : 0, -.9, .9) * .45; if (!stop) lean = mix(lean, clamp(go, -.6, .6), Math.min(1, dt * 9));
        const out = Math.abs(car - here.x(y)) > HALF - 11 && !run.over && !stop;
        if (out) { off += dt; if (rnd() < .5) emit('dust', { car, y }); if (off > .75) { off = -.9; api.say(api.word('backToRoad'), 1200); run.mark(false); } } else off = Math.max(0, off - dt);
        target = Math.max(0, target - dt * 2);
      }
    };
  }
};
