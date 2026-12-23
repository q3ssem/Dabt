// The navigator: cards say right, left, straight on, as the driver sees it; the town is seen from above.
// The rules alone: no drawing, no sound, no words.
import { TAU, clamp } from '../../engines/math/1.js';
const N = 5, G0 = 55, GS = 80, Y0 = 306, X = i => G0 + i * GS, Y = j => Y0 + j * GS, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], TURN = { u: 0, r: 1, l: 3 };
export { G0, GS, Y0, X, Y };
export default {
  id: 'nav', mode: 'run', max: 24, run: { rounds: 8 }, sayY: 170,
  create(_, api) {
    const { run, rnd, emit } = api;
    let path, moves, leg, car, phase, open = 1, drag = null, t = 0, trailP = [], shake = 0;
    function next() { const n = Math.min(10, 3 + Math.ceil(run.lv * .6)); for (let k = 0; k < 900; k++) { let i = rnd() * N | 0, j = rnd() * N | 0, d = rnd() * 4 | 0; if (run.lv < 3) d = 0; else if (run.lv > 3 && rnd() < .5) d = 2; const p = [[i, j]], m = [], d0 = d; const used = new Set([i + ',' + j]); while (m.length < n) { const o = ['u', 'l', 'r'].filter(c => { const e = (d + TURN[c]) % 4, a = i + D[e][0], b = j + D[e][1]; return a >= 0 && b >= 0 && a < N && b < N && !used.has(a + ',' + b); }); if (!o.length) break; let c = o[rnd() * o.length | 0]; if (c === 'u' && o.length > 1 && rnd() < .55) c = o[1 + (rnd() * (o.length - 1) | 0)]; d = (d + TURN[c]) % 4; i += D[d][0]; j += D[d][1]; used.add(i + ',' + j); p.push([i, j]); m.push(c); } if (m.length < n || m.every(c => c === 'u')) continue; path = p; moves = m; car = { i: p[0][0], j: p[0][1], d: d0, x: X(p[0][0]), y: Y(p[0][1]), a: d0 * Math.PI / 2, tx: X(p[0][0]), ty: Y(p[0][1]) }; break; } leg = 0; phase = 'go'; open = 1; trailP = [[car.x, car.y]]; t = 0; api.wake(); }
    next();
    function go(e) { const a = car.i + D[e][0], b = car.j + D[e][1]; if (a < 0 || b < 0 || a >= N || b >= N) return false; car.i = a; car.j = b; car.d = e; car.tx = X(a); car.ty = Y(b); trailP.push([car.tx, car.ty]); emit('drive'); const ok = path[leg + 1][0] === a && path[leg + 1][1] === b; leg++; if (!ok) { phase = 'show'; shake = 1; if (!run.mark(false)) api.later(2600, next); } else if (leg === moves.length) { phase = 'win'; api.later(320, () => { emit('arrive', { car }); if (!run.mark(true)) api.later(1300, next); }); } return true; }
    const toward = (x, y) => { const dx = x - car.tx, dy = y - car.ty; if (Math.max(Math.abs(dx), Math.abs(dy)) < GS * .52) return -1; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; };
    const tryGo = (x, y) => { const e = toward(x, y); if (e < 0 || phase !== 'go') return; if (e === (car.d + 2) % 4 && leg === 0) { shake = .6; api.say(api.word('noBack'), 1100); drag = null; return; } go(e); };
    return {
      /* what the look may see */
      get trailP() { return trailP; }, get phase() { return phase; }, get path() { return path; }, get car() { return car; }, get shake() { return shake; }, get leg() { return leg; }, get t() { return t; }, get moves() { return moves; }, get open() { return open; },
      idle: true,
      down(x, y) { if (phase !== 'go') return; drag = { x, y, on: Math.hypot(x - car.tx, y - car.ty) < 46 }; if (!drag.on && y > 262) { const e = toward(x, y); if (e >= 0 && Math.hypot(x - car.tx - D[e][0] * GS, y - car.ty - D[e][1] * GS) < 40) tryGo(x, y); drag = null; } },
      move(x, y) { if (drag?.on) tryGo(x, y); },
      up() { drag = null; },
      probe() { if (phase !== 'go' || Math.hypot(car.x - car.tx, car.y - car.ty) > 3) return null; const [a, b] = path[leg + 1]; return { drag: [[car.tx, car.ty], [X(a), Y(b)]], hold: 20, n: 6, rest: 200 }; },
      step(dt) { t += dt; const q = api.calm ? 1 : Math.min(1, dt * 11); car.x += (car.tx - car.x) * q; car.y += (car.ty - car.y) * q; let da = (car.d * Math.PI / 2 - car.a) % TAU; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; car.a += da * q; shake = Math.max(0, shake - dt * 2); const hide = run.lv >= 3 && leg > 0 && phase === 'go'; open = clamp(open + dt * (hide ? -5 : 5), 0, 1); }
    };
  }
};
