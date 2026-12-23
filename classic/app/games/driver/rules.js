// The watchful driver: one thumb steers along a winding road, the eyes hunt for one sign among many.
// The rules alone: no drawing, no sound, no words.
import { mix, clamp, near } from '../../engines/math/1.js';
const SHAPES = ['circle', 'square', 'tri', 'star', 'moon', 'drop', 'cross', 'hex'];
const H = 336, NEAR = 800, CAR = 742, t2y = t => H + (NEAR - H) * t ** 1.75, y2t = y => ((y - H) / (NEAR - H)) ** (1 / 1.75);
export { H, NEAR, CAR, t2y };
export default {
  id: 'driver', mode: 'run', max: 30, sayY: 190, run: { secs: 75, first: 2, ups: 3 },
  create(_, api) {
    const { run, rnd, emit } = api;
    let s = 0, car = 215, want = 215, lean = 0, v = 1, signs = [], nextS = 1.4, side = 1, off = 0, warn = 0, steer = null, goal, since = 0, trees = [], nextT = 0, shake = 0, target = 0;
    const F = u => Math.sin(u * .9) * .55 + Math.sin(u * .43 + 1.3) * .75 + Math.sin(u * 1.7 + .6) * .22, amp = () => 68 + Math.min(72, run.lv * 5);
    const road = t => { const k = t ** 1.75; return [215 + amp() * F(s + (1 - t) * 3.4) * (.12 + .88 * k) * .95, 15 + 158 * k]; }, tc = y2t(CAR);
    const pick = () => ({ k: SHAPES[rnd() * Math.min(8, 4 + (run.lv >> 1)) | 0], c: rnd() * Math.min(6, 3 + (run.lv >> 2)) | 0 }), eq = (a, b) => a.k === b.k && a.c === b.c;
    const newGoal = () => { const o = goal; do goal = pick(); while (o && eq(o, goal)); since = 0; target = 1; };
    newGoal();
    function spawn() { let q; if (rnd() < .46) q = { ...goal }; else do { q = pick(); if (rnd() < .55) rnd() < .5 ? q.k = goal.k : q.c = goal.c; } while (eq(q, goal)); side = rnd() < .5 ? -1 : 1; signs.push({ ...q, side, at: performance.now(), t: .12, T: Math.max(.95, 2.55 - run.lv * .085), good: eq(q, goal), far: 34 + rnd() * 40 }); nextS = Math.max(.5, 1.45 - run.lv * .05) * (.7 + rnd() * .6); }
    const where = q => { const [x, w] = road(q.t), k = q.t ** 1.75; return [x + q.side * (w + q.far * (.16 + k)), t2y(q.t), .22 + k * .95]; };
    return {
      /* what the look may see */
      road, get s() { return s; }, get trees() { return trees; }, get signs() { return signs; }, where, tc, get car() { return car; }, get lean() { return lean; }, get goal() { return goal; }, get target() { return target; },
      idle: true,
      multi: true,
      down(x, y, id) { if (run.over) return; const q = near(signs.filter(q => !q.hit), x, y, 52, q => { const [X, Y, k] = where(q); return [X, Y - 82 * k]; }); if (q) { q.hit = 1; if (q.good) { run.rt((performance.now() - q.at) / 1000); const [X, Y, k] = where(q); emit('spark', { X, Y, k }); } else api.say(api.word('wrong'), 1200); run.mark(q.good); return; } if (steer === null) { steer = id; steer = { id, x, c: want }; } },
      move(x, y, id) { if (steer?.id === id) want = clamp(steer.c + (x - steer.x) * 1.25, 20, 410); },
      up(x, y, id) { if (steer?.id === id) steer = null; },
      probe() { const q = signs.find(q => q.good && !q.hit && q.t > .4 && q.t < .9); if (q) { const [X, Y, k] = where(q); return { tap: [X, Y - 82 * k], rest: 10 }; } const x = road(tc - .02)[0]; return Math.abs(x - want) > 18 ? { drag: [[215, 780], [215 + (x - want) / 1.25, 780]], n: 3, hold: 0, rest: 10 } : null; },
      step(dt) { const stop = api.paused; if (!stop) { if (!run.over) run.tick(dt); s += dt * (.46 + Math.min(.52, run.lv * .026)) * (run.over ? .5 : 1); since += dt; if (since > Math.max(8, 15 - run.lv * .4) && run.lv > 1 && !run.over) { newGoal(); signs.forEach(q => { q.good = false; }); api.say(api.word('newSign'), 1300); emit('bell'); } nextS -= dt; if (nextS <= 0 && !run.over) spawn(); nextT -= dt; if (nextT <= 0) { trees.push({ t: .05, side: rnd() < .5 ? -1 : 1, far: 120 + rnd() * 120 }); nextT = .55 + rnd() * .6; } } for (const q of trees) if (!stop) q.t += dt * (.12 + q.t * .5) * (.9 + run.lv * .03); for (const q of signs) if (!stop) q.t += dt / q.T * (.35 + q.t * 1.1); trees = trees.filter(q => q.t < 1.12); for (const q of signs) if (q.t > .97 && !q.hit) { q.hit = 1; if (q.good && !run.over) { api.say(api.word('missed'), 1200); run.mark(false); } } signs = signs.filter(q => q.t < 1.1); const [cx, w] = road(tc); const o = car; car += (want - car) * Math.min(1, dt * 9); lean = mix(lean, clamp((car - o) * .012, -.08, .08), .2); const out = Math.abs(car - cx) > w - 26 && !run.over && !stop; if (out) { off += dt; shake = 1; if (rnd() < .5) emit('dust', { car }); if (off > .75) { off = -.9; api.say(api.word('backToRoad'), 1200); run.mark(false); } } else { off = Math.max(0, off - dt); shake *= .9; } target = Math.max(0, target - dt * 2); }
    };
  }
};
