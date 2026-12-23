// Bridge planks: close the gap in the bridge with every plank. Tap turns a plank, drag lays it.
// The rules alone: no drawing, no sound, no words.
import { trail, rng } from '../../engines/math/1.js';
import stages from './stages.js';
const turn = c => { const r = c.map(([x, y]) => [-y, x]), mx = Math.min(...r.map(a => a[0])), my = Math.min(...r.map(a => a[1])); return r.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
export default {
  id: 'planks', mode: 'stages', stages,
  create(st, api) {
    const { emit } = api;
    const C = Math.min(344 / st.w, 330 / st.h, 62), OX = 215 - st.w * C / 2, OY = 318 - st.h * C / 2, R0 = rng(st.n * 31 + st.w), TR = st.n > 8 ? 4 : 3, rows = Math.ceil(st.n / TR), CW = 400 / TR, CH = Math.min(118, 316 / rows);
    const base = [...Array(st.n).keys()].map(i => { const L = String.fromCharCode(65 + i), c = [...st.g].map((v, k) => v === L ? [k % st.w, k / st.w | 0] : 0).filter(Boolean), x = Math.min(...c.map(a => a[0])), y = Math.min(...c.map(a => a[1])); return { c: c.map(a => [a[0] - x, a[1] - y]), sol: [x, y] }; });
    let Q, hand = null, log, hints, won = 0, press = null, spot = null, moves = 0;
    const orderI = base.map((_, i) => i).sort((a, b) => R0() - .5);
    const tray = q => { const k = orderI.indexOf(q.i), r = k / TR | 0, m = r === rows - 1 ? st.n - r * TR : TR; return [215 + ((m - 1) / 2 - (k % TR)) * CW, 552 + CH * (r + .5) + (316 - rows * CH) / 2]; };
    const dim = q => [Math.max(...q.c.map(a => a[0])) + 1, Math.max(...q.c.map(a => a[1])) + 1], small = q => { const [w, h] = dim(q); return Math.min(.72, (CW - 16) / (w * C), (CH - 12) / (h * C)); };
    function start() { Q = base.map((b, i) => { let c = b.c.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]), r = st.turn ? R0() * 4 | 0 : 0; for (let k = 0; k < r; k++) c = turn(c); const q = { i, c, at: null, r: 0, k: 1, spin: 0 }; [q.x, q.y] = tray(q); q.tx = q.x; q.ty = q.y; q.s = small(q); return q; }); log = []; hints = 0; won = 0; hand = null; api.wake(); }
    start();
    const snap = () => Q.map(q => ({ c: q.c, at: q.at, lock: q.lock })), rest = q => { if (q.at) { const [w, h] = dim(q); q.tx = OX + (q.at[0] + w / 2) * C; q.ty = OY + (q.at[1] + h / 2) * C; } else [q.tx, q.ty] = tray(q); };
    const fits = (q, x, y) => q.c.every(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < st.w && Y < st.h && st.g[Y * st.w + X] !== '.' && !Q.some(o => o !== q && o.at && o.c.some(([c, d]) => o.at[0] + c === X && o.at[1] + d === Y)); });
    const hitQ = (x, y) => { for (const q of Q.slice().reverse()) { const [w, h] = dim(q), s = q.at ? 1 : q.s, a = (x - q.x) / (C * s) + w / 2, b = (y - q.y) / (C * s) + h / 2; if (q.at ? q.c.some(c => a >= c[0] && a < c[0] + 1 && b >= c[1] && b < c[1] + 1) : Math.abs(x - q.x) < CW / 2 && Math.abs(y - q.y) < CH / 2) return q; } return null; };
    const done = () => { if (Q.every(q => q.at)) { won = 1; api.hud(api.word('complete')); for (let i = 0; i < 4; i++) emit('done', { OX, st, C, OY }); api.win(Math.max(1, 3 - hints)); } else api.hud(api.word('left', Q.filter(q => !q.at).length)); };
    const lay = (q, at) => { q.at = at; rest(q); Q.splice(Q.indexOf(q), 1); Q.unshift(q); };
    let busy;
    return {
      /* what the look may see */
      get spot() { return spot; }, get hand() { return hand; }, OX, C, OY, get Q() { return Q; }, get busy() { return busy; }, st, dim,
      idle: true,
      start,
      get probe() { return () => { if (won || hand) return null; const q = Q.find(q => { const b = base[q.i]; return !(q.at && q.at[0] === b.sol[0] && q.at[1] === b.sol[1] && q.c.map(String).sort().join() === b.c.map(String).sort().join()); }); if (!q || Math.hypot(q.x - q.tx, q.y - q.ty) > 3) return null; const b = base[q.i]; if (q.c.map(String).sort().join() !== b.c.map(String).sort().join()) return { tap: [q.x, q.y], rest: 200 }; const [w, h] = dim(q); return { drag: [[q.x, q.y], [OX + (b.sol[0] + w / 2) * C, OY + (b.sol[1] + h / 2) * C + 44]], rest: 200 }; }; },
      undo() { if (won || !log.length) return emit('no'); const s = log.pop(), by = new Map(s.map((v, i) => [v.i, v])); for (const q of Q) { const v = by.get(q.i); q.c = v.c; q.at = v.at; rest(q); } emit('undo'); done(); api.wake(); },
      hint() { if (won) return; const q = Q.filter(q => !q.lock)[0]; if (!q) return; hints++; const b = base[q.i], want = new Set(b.c.map(([x, y]) => (x + b.sol[0]) + ',' + (y + b.sol[1]))); for (const o of Q) if (o !== q && o.at && o.c.some(([x, y]) => want.has((x + o.at[0]) + ',' + (y + o.at[1])))) { o.at = null; rest(o); } q.c = b.c.slice(); q.lock = 1; lay(q, b.sol.slice()); log = []; emit('placed'); api.say(hints > 1 ? api.word('oneStar') : api.word('placed')); done(); api.wake(); },
      down(x, y) { if (won) return; const q = hitQ(x, y); if (!q) return; if (q.lock) return emit('no'); press = { x, y, q, t: performance.now(), s: snap().map((v, i) => ({ ...v, i: Q[i].i })) }; },
      move(x, y) { if (press && !hand && Math.hypot(x - press.x, y - press.y) > 8) { hand = press.q; hand.from = hand.at; hand.at = null; emit('take'); api.buzz(5); Q.splice(Q.indexOf(hand), 1); Q.push(hand); } if (hand) { hand.tx = x; hand.ty = y - 44; const [w, h] = dim(hand), a = Math.round((hand.tx - OX) / C - w / 2), b = Math.round((hand.ty - OY) / C - h / 2); spot = null; let m = 9; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (fits(hand, a + i, b + j)) { const d = Math.hypot(hand.tx - OX - (a + i + w / 2) * C, hand.ty - OY - (b + j + h / 2) * C) / C; if (d < m && d < .95) { m = d; spot = [a + i, b + j]; } } } },
      up() { const p = press; press = null; if (hand) { const q = hand; hand = null; if (spot) { lay(q, spot); emit('fit'); api.buzz(9); emit('dust', { q }); } else { rest(q); emit('drop'); } if (String(q.at) !== String(q.from)) log.push(p.s); spot = null; done(); return; } if (p && !p.q.at) { if (!st.turn) return emit('tap'); const q = p.q; log.push(p.s); q.c = turn(q.c); q.spin = -Math.PI / 2; emit('turn'); } },
      step(dt) { busy = !!hand; for (const q of Q.filter(q => q.at && q !== hand).concat(Q.filter(q => !q.at && q !== hand), hand ? [hand] : [])) { if (trail(q, dt, q === hand ? 20 : 14, api.calm)) busy = true; const want = q === hand ? 1.04 : q.at ? 1 : small(q); if (Math.abs(q.s - want) > .003) { q.s += (want - q.s) * Math.min(1, dt * 13); busy = true; } if (Math.abs(q.spin) > .01) { q.spin *= Math.max(0, 1 - dt * 14); busy = true; } else q.spin = 0; } }
    };
  }
};
