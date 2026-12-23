// The sailing plan: lay the orders in a row, then the ship sails them all by itself.
// The rules alone: no drawing, no sound, no words.
import { TAU, trail, inBox } from '../../engines/math/1.js';
import stages from './stages.js';
const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export { D };
export default {
  id: 'rover', mode: 'stages', stages,
  create(st, api) {
    const { run, emit } = api;
    const C = Math.min(346 / st.w, 340 / st.h, 74), OX = 215 - st.w * C / 2, OY = 312 - st.h * C / 2, X = i => OX + (i + .5) * C, Y = j => OY + (j + .5) * C;
    let main, proc, ship, got, phase, gen = 0, hand = null, log, hints, press = null, cur = -1, curP = -1, tries, focus = 0;
    const btn = { x: 78, y: 806, w: 120, h: 56, t: api.word('sail'), c: '#1f7f7c' }, PAL = st.p ? ['F', 'R', 'L', 'P'] : ['F', 'R', 'L'], palX = i => 382 - i * 68, rows = st.m > 7 ? 2 : 1, per = Math.ceil(st.m / rows);
    const SW = Math.min(st.p ? 50 : 56, 392 / Math.max(per, st.p + 1)), mY = st.p ? 592 : rows === 1 ? 640 : 604;
    const slot = (k, i) => k ? [215 + ((st.p - 1) / 2 - i) * SW - 26, 706] : [215 + ((Math.min(per, rows === 1 ? st.m : per) - 1) / 2 - i % per) * SW, mY + (i / per | 0) * (SW + 10)], arr = k => k ? proc : main, len = k => k ? st.p : st.m;
    const dock = () => { ship = { i: st.s[0], j: st.s[1], d: st.s[2], x: X(st.s[0]), y: Y(st.s[1]), a: st.s[2] * Math.PI / 2 }; got = new Set(); cur = curP = -1; };
    function start() { gen++; main = Array(st.m).fill(null); proc = Array(st.p).fill(null); log = []; hints = 0; tries = 0; phase = 'plan'; hand = null; dock(); api.wake(); }
    start();
    const push = () => { log.push([main.slice(), proc.slice()]); if (log.length > 60) log.shift(); };
    function add(c, k = -1, i = -1) { if (k < 0) { const o = st.p && focus && c !== 'P' ? [1, 0] : [0, 1]; for (const q of o) { if (q && (c === 'P' || !st.p)) continue; const j = arr(q).indexOf(null); if (j >= 0) { k = q; i = j; break; } } } if (k < 0) return emit('no'); if (k && c === 'P') { api.say(api.word('noSelf')); return emit('no'); } push(); arr(k)[i] = c; emit('go'); }
    async function sail() { const id = ++gen; if (main.every(c => !c)) return api.say(api.word('orderFirst')); phase = 'run'; tries++; dock(); emit('horn'); await api.wait(500); const all = () => got.size === st.b.length; let end = '', n = 0; const T = api.calm ? 160 : 400;
      const act = async c => { if (c === 'L' || c === 'R') { ship.d = (ship.d + (c === 'R' ? 1 : 3)) % 4; emit('turn'); } else { const i = ship.i + D[ship.d][0], j = ship.j + D[ship.d][1]; if (i < 0 || j < 0 || i >= st.w || j >= st.h || st.r.some(r => r[0] === i && r[1] === j)) { ship.bump = 1; emit('crash', { X, ship, C, Y }); end = 'x'; return; } ship.i = i; ship.j = j; emit('sail'); const b = st.b.findIndex(b => b[0] === i && b[1] === j); if (b >= 0 && !got.has(b)) setTimeout(() => { if (id !== gen) return; got.add(b); emit('buoy', { got, X, i, Y, j }); }, T * .6); if (b >= 0) got.has(b) || (act.p = 1); } await api.wait(T); if (id !== gen) return; if (ship.i === st.e[0] && ship.j === st.e[1] && all()) end = 'w'; };
      for (cur = 0; cur < st.m && !end && id === gen; cur++) { const c = main[cur]; if (!c) continue; if (c === 'P') { for (curP = 0; curP < st.p && !end && id === gen; curP++) if (proc[curP] && ++n < 80) await act(proc[curP]); curP = -1; } else if (++n < 80) await act(c); if (end) break; } if (id !== gen) return;
      if (end === 'w') { phase = 'won'; for (let k = 0; k < 3; k++) emit('arrive', { X, st, Y }); api.win(Math.max(1, 3 - hints)); return; } emit('no'); await api.wait(800); if (id !== gen) return; api.say(end === 'x' ? api.word('crashed') : !all() ? api.word('buoysLeft') : api.word('short')); phase = 'plan'; dock(); }
    const find = (x, y) => { for (const k of st.p ? [0, 1] : [0]) for (let i = 0; i < len(k); i++) { const [a, b] = slot(k, i); if (Math.abs(x - a) < SW / 2 && Math.abs(y - b) < SW / 2 + 5) return [k, i]; } return null; };
    return {
      /* what the look may see */
      X, st, Y, C, get got() { return got; }, get ship() { return ship; }, mY, rows, SW, per, get focus() { return focus; }, len, slot, arr, get phase() { return phase; }, get curP() { return curP; }, get cur() { return cur; }, PAL, palX, btn, get hand() { return hand; }, OX, OY,
      idle: true,
      start,
      close() { gen++; },
      get probe() { return () => { if (phase !== 'plan' || hand) return null; for (const k of [0, 1]) for (let i = 0; i < len(k); i++) { const c = st.sol[k][i] || null; if (arr(k)[i] !== c && c) { const [x, y] = slot(k, i); return { drag: [[palX(PAL.indexOf(c)), 800], [x, y + 30]], n: 5, hold: 60, rest: 40 }; } } return { tap: [btn.x, btn.y], rest: 300 }; }; },
      undo() { if (phase !== 'plan' || !log.length) return emit('no'); [main, proc] = log.pop(); emit('undo'); },
      hint() { if (phase !== 'plan') return; for (const k of [0, 1]) for (let i = 0; i < len(k); i++) if (st.sol[k][i] && arr(k)[i] !== st.sol[k][i]) { push(); arr(k)[i] = st.sol[k][i]; hints++; emit('placed'); api.say(hints > 1 ? api.word('oneStar') : api.word('placed')); return; } api.say(api.word('planRight')); },
      down(x, y) { if (inBox(x, y, btn)) { btn.down = 1; return; } if (phase === 'run') { gen++; phase = 'plan'; dock(); return; } if (phase !== 'plan') return; const i = PAL.findIndex((_, i) => Math.hypot(x - palX(i), y - 800) < 34); if (i >= 0) { press = { c: PAL[i], x, y }; return; } const s = find(x, y); if (s) { focus = s[0]; const c = arr(s[0])[s[1]]; if (c) press = { c, x, y, s }; } else if (st.p && Math.abs(y - 706) < 40) focus = 1; else if (Math.abs(y - mY) < 50) focus = 0; },
      move(x, y) { if (press && !hand && Math.hypot(x - press.x, y - press.y) > 9) { hand = { c: press.c, x: press.x, y: press.y, tx: x, ty: y - 30 }; if (press.s) { push(); arr(press.s[0])[press.s[1]] = null; } emit('take'); } if (hand) { hand.tx = x; hand.ty = y - 30; } },
      up(x, y) { if (btn.down) { btn.down = 0; if (inBox(x, y, btn, 16) && phase === 'plan') sail(); return; } if (hand) { const h = hand; hand = null; press = null; const s = find(h.tx, h.ty); if (s) { focus = s[0]; add(h.c, ...s); } else emit('drop'); return; } if (press) { const p = press; press = null; if (p.s) { push(); arr(p.s[0])[p.s[1]] = null; emit('undo'); } else add(p.c); } },
      step(dt) { const q = api.calm ? 1 : Math.min(1, dt * 9); ship.x += (X(ship.i) - ship.x) * q; ship.y += (Y(ship.j) - ship.y) * q; let da = (ship.d * Math.PI / 2 - ship.a) % TAU; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; ship.a += da * q; ship.bump = Math.max(0, (ship.bump || 0) - dt * 2); btn.t = phase === 'run' ? api.word('stop') : api.word('sail'); btn.c = phase === 'run' ? '#8f3a2c' : '#1f7f7c'; if (hand) { trail(hand, dt, 17, api.calm); } }
    };
  }
};
