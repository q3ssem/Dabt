// The sculptor: chisel cubes away until the block throws the two shadows asked for, or matches a model seen from another side.
// The rules alone: no drawing, no sound, no words.
import { rng } from '../../engines/math/1.js';
const rot = (h, n, r) => { let a = h; for (let k = 0; k < r; k++) { const b = Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) b[x * n + (n - 1 - y)] = a[y * n + x]; a = b; } return a; };
const front = (h, n) => Array.from({ length: n }, (_, x) => Math.max(...Array.from({ length: n }, (_, y) => h[y * n + x]))), side = (h, n) => Array.from({ length: n }, (_, y) => Math.max(...h.slice(y * n, y * n + n)));
const over = (h, n, X, Y) => { for (let d = 2 * n - 2; d >= 0; d--) for (let x = Math.min(n - 1, d); x >= 0 && d - x < n; x--) { const y = d - x, k = y * n + x, a = Math.abs(X - (x - y) * .866) / .866; if (a > 1) continue; const t = (x + y) * .5 - h[k] * .92; if (Y >= t - .5 * (1 - a) && Y <= t + .5 * (1 - a) + h[k] * .92) return k; } return -1; };
const seen = (h, n) => h.every((v, k) => [v, v + 1].every((z, i) => { const H = h.slice(); H[k] = z; const x = k % n, y = k / n | 0; let c = 0; for (let a = -.8; a < .9; a += .2) for (let b = -.8; b < .9; b += .2) if (Math.abs(a) + Math.abs(b) < .95 && over(H, n, (x - y) * .866 + a * .866, (x + y) * .5 - z * .92 + b * .5) === k) c++; return c >= (i ? 8 : 6); }));
const FROM = [0,0,0,0,0,0,0,0,0,0,160,18,48,1075,8,60,369885,121419,120586,375409,0,17961,0,222258,0,2018938,0,43374,0,35137];
const stages = Array.from({ length: 30 }, (_, i) => { const model = i >= 10 && i < 20 || i >= 20 && i % 2 === 1, n = i < 10 ? 3 : i < 16 ? 3 : 4, H = i < 4 ? 3 : i < 10 ? 4 : n === 3 ? 3 : 4; for (let q = FROM[i] || 0; ; q++) { const R = rng(i * 911 + q * 17 + 5), h = Array.from({ length: n * n }, () => model ? [1, 1, 2, 2, 2, 3, 3, H, 0, H][R() * 10 | 0] : R() * (H + 1) | 0); if (front(h, n).some(v => !v) || side(h, n).some(v => !v)) continue; const K = h.reduce((a, b) => a + b, 0); if (model) { const r = i < 13 ? 1 : i < 17 ? 2 : 1 + (i % 3), t = rot(h, n, r); if (!seen(t, n) || !seen(h, n) || new Set(h).size < 3 || t.join() === h.join() || K < n * n * .8) continue; return { n, H, m: 1, h, r, K, q }; } const F = front(h, n), S = side(h, n), lo = Array.from({ length: H }, (_, v) => (v + 1) * Math.max(F.filter(a => a === v + 1).length, S.filter(a => a === v + 1).length)).reduce((a, b) => a + b, 0); if (Math.max(...F) !== Math.max(...S) || new Set(F).size + new Set(S).size < 4) continue; const hi = F.reduce((a, f) => a + S.reduce((b, s) => b + Math.min(f, s), 0), 0); if (hi - lo < 4) continue; const k = i < 4 ? hi - (i % 3) : i < 7 ? Math.round((lo + hi) / 2) : lo + (i % 2); return { n, H, F, S, K: k, sol: solve(n, F, S, k) }; } });
function solve(n, F, S, K) { // keep one full column for every row and every file, pairing equal heights; then take the rest down until K cubes stay
  const h = Array.from({ length: n * n }, (_, k) => Math.min(F[k % n], S[k / n | 0])), keep = new Set(), X = new Set(F.keys()), Y = new Set(S.keys()); for (const x of [...X]) for (const y of Y) if (F[x] === S[y]) { keep.add(y * n + x); X.delete(x); Y.delete(y); break; } for (const x of X) { const y = S.findIndex(v => v >= F[x]); keep.add(y * n + x); } for (const y of Y) { const x = F.findIndex(v => v >= S[y]); keep.add(y * n + x); }
  let c = h.reduce((a, b) => a + b, 0); for (let k = 0; k < n * n && c > K; k++) if (!keep.has(k)) { const d = Math.min(h[k], c - K); h[k] -= d; c -= d; } return c === K && front(h, n).join() === F.join() && side(h, n).join() === S.join() ? h : null; }
export { rot, front, side };
export default {
  id: 'sculpt', mode: 'stages', stages, sayY: 246,
  create(st, api) {
    const { emit } = api;
    const n = st.n, Z = n === 3 ? 54 : 42, O = [215, st.m ? 600 : 566];
    let h, log, hints, won = 0, bump = -1, bt = 0, trn = 0, th = 0, drag = null;
    const M = n - 1, OY = O[1] + (n === 3 ? 70 : 72), view = k => { let x = k % n, y = k / n | 0; for (let i = 0; i < (trn % 4 + 4) % 4; i++) [x, y] = [M - y, x]; return [x, y]; };
    const pos = (x, y, z) => [O[0] + (x - y) * Z * .866, OY + (x + y - M) * Z * .5 - z * Z * .92];
    function start() { h = Array(n * n).fill(st.H); log = []; hints = 0; won = 0; trn = 0; th = 0; hud(); api.wake(); }
    const total = () => h.reduce((a, b) => a + b, 0), hud = () => api.hud(api.word('tally', total(), st.K));
    start();
    const good = () => total() === st.K && (st.m ? h.join() === st.h.join() : front(h, n).join() === st.F.join() && side(h, n).join() === st.S.join());
    const hit = (x, y) => { const L = h.map((_, k) => [k, ...view(k)]).sort((a, b) => b[1] + b[2] - a[1] - a[2]); for (const [k, i, j] of L) { const [X, Y] = pos(i, j, h[k]), dx = Math.abs(x - X) / (Z * .866); if (dx > 1) continue; if (y >= Y - Z * .5 * (1 - dx) && y <= Y + Z * .5 * (1 - dx) + h[k] * Z * .92 + 4) return k; } return -1; };
    const turnBy = d => { if (st.m || won) return; trn += d; emit('turn'); api.wake(); };
    function cut(k) { if (won || k < 0) return; if (!h[k]) return emit('no'); log.push(k); const [X, Y] = pos(...view(k), h[k]); h[k]--; bump = k; bt = 1; emit('chip'); api.buzz(8); emit('dust', { X, Y }); hud(); if (good()) { won = 1; for (let i = 0; i < 4; i++) emit('spark', { i }); api.win(Math.max(1, 3 - hints)); } else if (total() < st.K) api.say(api.word('tooMuch'), 1600); api.wake(); }
    const want = () => { const t = st.m ? st.h : st.sol; return h.findIndex((v, k) => v > t[k]); };
    return {
      /* what the look may see */
      st, n, get h() { return h; }, get trn() { return trn; }, O, OY, Z, get th() { return th; }, get bump() { return bump; }, get bt() { return bt; },
      idle: false,
      start,
      get probe() { return () => { if (won) return null; const k = want(); if (k < 0) return null; const [x, y] = pos(...view(k), h[k]); for (const [a, b] of [[0, 0], [0, -.3], [-.5, 0], [.5, 0], [-.7, .6], [.7, .6], [0, .4], [-.4, -.15], [.4, -.15]]) if ([[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([i, j]) => hit(x + a * Z * .866 + i, y + b * Z * .5 + j) === k)) return { tap: [x + a * Z * .866, y + b * Z * .5], rest: 60 }; const o = h.findIndex((v, q) => v > (st.m ? st.h : st.sol)[q] && q !== k && [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([i, j]) => { const [X, Y] = pos(...view(q), v); return hit(X + i, Y + j) === q; })); if (o >= 0) return { tap: pos(...view(o), h[o]), rest: 60 }; return { tap: [392, 760], rest: 700 }; }; },
      undo() { if (won || !log.length) return emit('no'); h[log.pop()]++; emit('undo'); hud(); api.wake(); },
      hint() { if (won) return; const t = st.m ? st.h : st.sol; const over = h.findIndex((v, k) => v < t[k]); if (over >= 0) { api.say(api.word('undoFirst')); return; } const k = want(); if (k < 0) return; hints++; while (h[k] > t[k]) { log.push(k); h[k]--; } emit('hinted'); bump = k; bt = 1; const [x, y] = pos(...view(k), h[k]); emit('burst', { x, y }); hud(); api.say(hints > 1 ? api.word('oneStar') : api.word('hinted')); if (good()) { won = 1; api.win(Math.max(1, 3 - hints)); } api.wake(); },
      down(x, y) { drag = { x, y, m: 0 }; },
      move(x, y) { if (!drag || st.m) return; const d = x - drag.x; if (Math.abs(d) > 46) { turnBy(d > 0 ? -1 : 1); drag.x = x; drag.m = 1; } },
      up(x, y) { const d = drag; drag = null; if (!d || d.m) return; if (!st.m && y > 716 && (x < 78 || x > 352)) return turnBy(x < 78 ? -1 : 1); if (Math.hypot(x - d.x, y - d.y) < 26) cut(hit(d.x, d.y)); },
      step(dt) { bt = Math.max(0, bt - dt * 4); const tt = trn * Math.PI / 2; if (Math.abs(tt - th) > .004) th = api.calm ? tt : th + (tt - th) * Math.min(1, dt * 8); else th = tt; }
    };
  }
};
