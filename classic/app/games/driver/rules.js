// The watchful driver, seen from above: one winding road without an end, a car that climbs it and an eye that goes calmly with the car.
// One thumb keeps it on the road, the eyes hunt for one sign among many. Nothing jumps and nothing sways.
// The rules alone: no drawing, no sound, no words.
import { mix, clamp, near } from '../../engines/math/1.js';
const SHAPES = ['circle', 'square', 'tri', 'star', 'moon', 'drop', 'cross', 'hex'];
/* the road is made of pieces, LEG long, that begin and end straight in the middle, so that any piece follows any other. HALF is half the road, JOIN the straight at each end */
const LEG = 860, JOIN = 36, HALF = 60, PI = Math.PI;
const BENDS = [k => 88 * Math.sin(PI * k) ** 2, k => 100 * Math.sin(2 * PI * k) * Math.sin(PI * k), k => 100 * -(Math.sin(PI * k) ** 2) * (1 + .5 * Math.sin(3 * PI * k)), k => 56 * Math.sin(3 * PI * k) * Math.sin(PI * k), k => 98 * Math.sin(2 * PI * k + .5) * Math.sin(PI * k) ** 2, k => 34 * Math.sin(4 * PI * k) * Math.sin(PI * k)]; // no bend is tighter than 112: gentle to the eye
/** the middle of the road in a piece, at v from its foot */
const bend = (kind, turn, v) => 215 + (turn ? -1 : 1) * BENDS[kind](clamp((v - JOIN) / (LEG - 2 * JOIN), 0, 1));
export { LEG, JOIN, HALF, BENDS, bend };
export default {
  id: 'driver', mode: 'run', max: 30, sayY: 236, run: { secs: 75, first: 2, ups: 3 },
  create(_, api) {
    const { run, rnd, emit } = api;
    let d = 420, y = 760, car = 215, want = 215, lean = 0, signs = [], nextS = 1.4, off = 0, steer = null, goal, since = 0, target = 0;
    const legs = [];
    /** the pieces come one by one, never the same twice running; the sharper ones wait for the higher levels */
    const leg = i => { while (legs.length <= i) { const n = legs.length, most = Math.min(6, 3 + (run.lv >> 2)); let kind = n ? rnd() * most | 0 : 0; if (n && kind === legs[n - 1].kind) kind = (kind + 1) % most; legs.push({ n, kind, turn: n ? rnd() < .5 : false }); } return legs[i]; };
    const road = u => { const i = Math.max(0, Math.floor(u / LEG)), l = leg(i); return bend(l.kind, l.turn, u - i * LEG); }, at = Y => road(d + y - Y);
    car = want = road(d);
    const pick = () => ({ k: SHAPES[rnd() * Math.min(8, 4 + (run.lv >> 1)) | 0], c: rnd() * Math.min(6, 3 + (run.lv >> 2)) | 0 }), eq = (a, b) => a.k === b.k && a.c === b.c;
    const newGoal = () => { const o = goal; do goal = pick(); while (o && eq(o, goal)); since = 0; target = 1; };
    newGoal();
    const pace = () => (62 + Math.min(52, run.lv * 2.6)) * (run.over ? .5 : 1), stay = () => Math.max(.95, 2.55 - run.lv * .085), yOf = q => d + y - q.u;
    /** a free spot beside the road, clear of the other signs and of the car */
    function spot() { for (let i = 0; i < 24; i++) { const Y = 296 + rnd() * 320, X = at(Y) + (rnd() < .5 ? -1 : 1) * (HALF + 40 + rnd() * 34); if (X < 44 || X > 386 || Math.hypot(X - car, Y - y) < 96) continue; if ([-34, 0, 34].some(e => Math.abs(X - at(Y + e)) < HALF + 35)) continue; if (signs.some(q => Math.hypot(q.x - X, yOf(q) - Y) < 92)) continue; return [X, d + y - Y]; } return null; }
    function spawn() { const p = spot(); if (!p) { nextS = .12; return; } let q; if (rnd() < .46) q = { ...goal }; else do { q = pick(); if (rnd() < .55) rnd() < .5 ? q.k = goal.k : q.c = goal.c; } while (eq(q, goal)); signs.push({ ...q, x: p[0], u: p[1], at: performance.now(), t: .12, T: stay(), good: eq(q, goal) }); nextS = Math.max(.5, 1.45 - run.lv * .05) * (.7 + rnd() * .6); }
    return {
      /* what the look may see */
      get d() { return d; }, get y() { return y; }, get car() { return car; }, get lean() { return lean; }, get out() { return Math.abs(car - road(d)) > HALF - 11; }, get signs() { return signs; }, get goal() { return goal; }, get target() { return target; }, leg, yOf,
      idle: true,
      multi: true,
      down(x, Y, id) { if (run.over) return; const q = near(signs.filter(q => !q.hit), x, Y, 50, q => [q.x, yOf(q)]); if (q) { q.hit = 1; if (q.good) { run.rt((performance.now() - q.at) / 1000); emit('spark', { X: q.x, Y: yOf(q) }); } else api.say(api.word('wrong'), 1200); run.mark(q.good); return; } if (steer === null) steer = { id, x, c: want }; },
      move(x, _, id) { if (steer?.id === id) want = clamp(steer.c + (x - steer.x) * 1.25, 20, 410); },
      up(x, _, id) { if (steer?.id === id) steer = null; },
      probe() { const q = signs.find(q => q.good && !q.hit && q.t > .3); if (q) return { tap: [q.x, yOf(q)], rest: 10 }; const x = road(d + 16); return Math.abs(x - want) > 9 ? { drag: [[215, 860], [215 + (x - want) / 1.25, 860]], n: 3, hold: 0, rest: 4 } : null; },
      step(dt) {
        const stop = api.paused, o = car, v = pace();
        if (!stop) {
          if (!run.over) run.tick(dt); d += dt * v; since += dt; y = mix(y, 700 - Math.min(40, run.lv * 2), Math.min(1, dt * .9)); // the car itself gains ground on the screen, and more of the road is seen behind it
          if (since > Math.max(8, 15 - run.lv * .4) && run.lv > 1 && !run.over) { newGoal(); signs.forEach(q => { q.good = false; }); api.say(api.word('newSign'), 1300); emit('bell'); }
          nextS -= dt; if (nextS <= 0 && !run.over) spawn();
          for (const q of signs) q.t += dt / q.T * (.35 + q.t * 1.1);
          for (const q of signs) if (q.t > .97 && !q.hit) { q.hit = 1; if (q.good && !run.over) { api.say(api.word('missed'), 1200); run.mark(false); } }
          signs = signs.filter(q => q.t < 1.1);
        }
        if (run.over) want = road(d + 20); car += (want - car) * Math.min(1, dt * 9);
        /* it looks where it goes: along the road, and to the side it is pulled to */
        const go = Math.atan((road(d + 26) - road(d - 26)) / 52) * .55 + clamp(dt ? (car - o) / dt / v : 0, -.9, .9) * .45; if (!stop) lean = mix(lean, clamp(go, -.6, .6), Math.min(1, dt * 9));
        const out = Math.abs(car - road(d)) > HALF - 11 && !run.over && !stop;
        if (out) { off += dt; if (rnd() < .5) emit('dust', { car, y, d }); if (off > .75) { off = -.9; api.say(api.word('backToRoad'), 1200); run.mark(false); } } else off = Math.max(0, off - dt);
        target = Math.max(0, target - dt * 2);
      }
    };
  }
};
