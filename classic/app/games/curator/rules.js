// The museum keeper: set every piece in its place as the picture cards say. One arrangement only is right.
// The rules alone: no drawing, no sound, no words.
import { trail, near } from '../../engines/math/1.js';
import { holds } from './holds.js';
import { called } from '../../engines/things/1.js';
import stages from './stages.js';
export default {
  id: 'curator', mode: 'stages', stages, sayY: 330,
  create(st, api) {
    const { emit } = api;
    const n = st.it.length, C = st.w === 2 ? 122 : st.w === 3 ? (st.h === 2 ? 116 : 94) : 88, OX = 215 - st.w * C / 2, OY = 128, H = st.h * C, TY = OY + H + 46, rowsT = n > 9 ? 2 : 1, per = Math.ceil(n / rowsT), TS = Math.min(58, 404 / per);
    const CY = TY + rowsT * 50 - 4, nc = st.c.length, colsC = nc > 6 || CY > 540 ? 4 : 3, rowsC = Math.ceil(nc / colsC), CW = 408 / colsC, CH = Math.min(112, (856 - CY) / rowsC);
    let Q, hand = null, over = -1, log, hints, won = 0, bad = null, press = null;
    const cell = p => [OX + (p % st.w + .5) * C, OY + ((p / st.w | 0) + .5) * C - 1], home = q => { const r = q.i / per | 0, m = r === rowsT - 1 ? n - r * per : per; return [215 + ((m - 1) / 2 - q.i % per) * TS, TY + r * 50]; };
    function start() { Q = st.it.map((v, i) => { const q = { v, i, p: -1, r: 0 }; [q.x, q.y] = home(q); return q; }); log = []; hints = 0; won = 0; bad = null; hand = null; api.wake(); }
    start();
    const at = p => Q.find(q => q.p === p), push = () => log.push(Q.map(q => q.p)), N = k => called(st.it[k].k), ORD = [api.word('first'), api.word('second'), api.word('third'), api.word('fourth')];
    const say = c => ({ left: () => api.word('left', N(c[1]), N(c[2])), up: () => api.word('above', N(c[1]), N(c[2])), same: () => api.word('sameRow', N(c[1]), N(c[2])), line: () => api.word('sameCol', N(c[1]), N(c[2])), beside: () => api.word('beside', N(c[1]), N(c[2])), apart: () => api.word('apart', N(c[1]), N(c[2])), over: () => api.word('higher', N(c[1]), N(c[2])), row: () => api.word('inRow', N(c[1]), ORD[c[2]]), col: () => api.word('inCol', N(c[1]), ORD[c[2]]), corner: () => api.word('corner', N(c[1])) })[c[0]]();
    function judge() { bad = null; if (Q.some(q => q.p < 0)) return; const A = Q.map(q => q.p); bad = st.c.map(c => !holds(c, A, st.w, st.h)); if (!bad.some(Boolean)) { won = 1; for (let k = 0; k < n; k += 2) emit('spark', { cell, k }); api.win(Math.max(1, 3 - hints)); } else { emit('no'); api.say(api.word('notYet'), 1800); } }
    const cpos = i => { const r = i / colsC | 0, m = r === rowsC - 1 ? nc - r * colsC : colsC; return [215 + ((m - 1) / 2 - i % colsC) * CW, CY + CH * (r + .5)]; };
    let busy;
    return {
      /* what the look may see */
      get over() { return over; }, get hand() { return hand; }, cell, C, get Q() { return Q; }, st, cpos, CW, CH, get bad() { return bad; }, get busy() { return busy; }, OY, H, OX, n,
      idle: false,
      start,
      get probe() { return () => { if (won || hand) return null; const q = Q.find(q => q.p !== st.at[q.i]); return q ? { drag: [[q.x, q.y], [cell(st.at[q.i])[0], cell(st.at[q.i])[1] + 34]], n: 6, hold: 60 } : null; }; },
      undo() { if (won || !log.length) return emit('no'); const s = log.pop(); Q.forEach((q, i) => { q.p = s[i]; }); bad = null; emit('undo'); api.wake(); },
      hint() { if (won) return; const q = Q.find(q => q.p !== st.at[q.i]); if (!q) return; push(); const o = at(st.at[q.i]); if (o) o.p = -1; q.p = st.at[q.i]; q.lock = 1; hints++; emit('placed'); api.say(hints > 1 ? api.word('oneStar') : api.word('placed')); judge(); api.wake(); },
      down(x, y) { if (won) return; const q = near(Q, x, y, Math.max(30, C * .5), q => [q.x, q.y]); if (q && !q.lock && (y < CY - 4)) { hand = q; q.from = q.p; q.tx = x; q.ty = y - 34; emit('take'); api.buzz(5); return; } const i = st.c.findIndex((_, i) => { const [X, Y] = cpos(i); return Math.abs(x - X) < CW / 2 && Math.abs(y - Y) < CH / 2; }); if (i >= 0) { api.say(say(st.c[i]), 2600); emit('tap'); } },
      move(x, y) { if (!hand) return; hand.tx = x; hand.ty = y - 34; const a = Math.floor((hand.tx - OX) / C), b = Math.floor((hand.ty - OY) / C); over = a >= 0 && b >= 0 && a < st.w && b < st.h ? b * st.w + a : -1; if (over >= 0 && at(over)?.lock) over = -1; },
      up() { if (!hand) return; const q = hand; hand = null; if (over !== q.from) { push(); const o = over >= 0 ? at(over) : null; if (o && o !== q) o.p = q.from; q.p = over; emit('put', { over }); judge(); } over = -1; },
      step(dt) { busy = !!hand; for (const q of Q) { if (q === hand) continue; [q.tx, q.ty] = q.p >= 0 ? cell(q.p) : home(q); if (trail(q, dt, 13, api.calm)) busy = true; const s = q.p >= 0 ? C - 24 : Math.min(48, TS - 1); q.s = q.s ? q.s + (s - q.s) * Math.min(1, dt * 13) : s; if (Math.abs(q.s - s) > .4) busy = true; } if (hand) { trail(hand, dt, 19, api.calm); } }
    };
  }
};
