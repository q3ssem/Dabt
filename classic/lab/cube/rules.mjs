// المكعب المختوم: القواعد. s = { p: الخانة, o: الاتجاه من 24, m: النقوش المختومة, c: البلاط المنهار }
// المرحلة: holes فراغ، crack بلاط متشقق ينهار بعد مغادرته، disc أقراص [خانة, 1 مع الساعة أو −1]، goals نقوش [خانة, وجه].
export const W = 6, H = 11, N = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
/** كل وجه: ناظمه ومحورا رسمه على جسم المكعب (س يمين، ص نحونا، ع أعلى) */
export const FACE = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, -1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [-1, 0, 0], [0, 0, -1]], [[1, 0, 0], [0, -1, 0], [0, 0, -1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]]];
/** انقلاب متجه بزاوية نحو الاتجاه d */
export const spin = ([x, y, z], d, c, s) => { const a = x * DX[d] + y * DY[d], n = a * c + z * s - a; return [x + n * DX[d], y + n * DY[d], -a * s + z * c]; };
/** دوران متجه حول المحور الرأسي، مع الساعة كما نراه */
export const yaw = ([x, y, z], c, s) => [x * c - y * s, x * s + y * c, z];
const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], int = m => m.map(v => v.map(q => Math.round(q) + 0)); export const ORI = [I], ROLL = [], YAW = []; const id = new Map([[I.join('|'), 0]]), find = m => { const k = m.join('|'); if (!id.has(k)) { id.set(k, ORI.length); ORI.push(m); } return id.get(k); };
for (let i = 0; i < ORI.length; i++) { ROLL[i] = [0, 1, 2, 3].map(d => find(int(ORI[i].map(v => spin(v, d, 0, 1))))); YAW[i] = [1, -1].map(e => find(int(ORI[i].map(v => yaw(v, 0, e))))); }
export const turn = (m, v) => [0, 1, 2].map(k => m[0][k] * v[0] + m[1][k] * v[1] + m[2][k] * v[2]);
export const DOWN = ORI.map(m => FACE.findIndex(f => turn(m, f[0])[2] === -1)), TOP = ORI.map(m => FACE.findIndex(f => turn(m, f[0])[2] === 1));
export const step = (p, d) => { const x = p % W + DX[d], y = (p / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
export const gone = (st, s, p) => { const i = st.crack.indexOf(p); return i >= 0 && (s.c >> i & 1) === 1; };
export const floor = (st, s, p) => p >= 0 && !st.holes.includes(p) && !gone(st, s, p);
export const fresh = st => ({ p: st.p, o: st.o, m: 0, c: 0 });
/** دحرجة نحو d: ينهار البلاط المتشقق الذي غادرناه، ثم يديرنا القرص إن وُجد، ثم يُختم النقش */
export function apply(st, s, d) { const p = step(s.p, d); if (!floor(st, s, p)) return null; const i = st.crack.indexOf(s.p), c = i < 0 ? s.c : s.c | 1 << i, k = st.disc.find(q => q[0] === p); let o = ROLL[s.o][d], m = s.m; if (k) o = YAW[o][k[1] > 0 ? 0 : 1]; st.goals.forEach(([g, f], j) => { if (g === p && f === DOWN[o]) m |= 1 << j; }); return { p, o, m, c }; }
export const moves = (st, s) => [0, 1, 2, 3].map(m => ({ m, s: apply(st, s, m) })).filter(x => x.s);
export const won = (st, s) => s.m === (1 << st.goals.length) - 1;
export const key = s => ((s.p * 24 + s.o) * 32 + s.m) * 32 + s.c;
let P = null, Q = null; const SIZE = N * 24 * 32 * 32;
/** أقصر طريق من وضع ما، ببحث كامل سريع على جداول مرقّمة. يعيد الدحرجات أو null */
export function path(st, s) {
  P ||= new Int32Array(SIZE); Q ||= new Int32Array(SIZE); P.fill(-1); const at = new Int8Array(N * 4).fill(-1), cr = new Int8Array(N).fill(-1), dk = new Int8Array(N), gl = Array.from({ length: N }, () => 0), gf = new Int8Array(N).fill(-1), all = (1 << st.goals.length) - 1; for (let p = 0; p < N; p++) for (let d = 0; d < 4; d++) { const q = step(p, d); at[p * 4 + d] = q >= 0 && !st.holes.includes(q) ? q : -1; } st.crack.forEach((p, i) => { cr[p] = i; }); st.disc.forEach(([p, e]) => { dk[p] = e; }); st.goals.forEach(([p, f], j) => { gl[p] = 1 << j; gf[p] = f; });
  const s0 = key(s); if (won(st, s)) return []; P[s0] = -2; let h = 0, t = 0; Q[t++] = s0;
  while (h < t) { const u = Q[h++], c = u & 31, m = u >> 5 & 31, r = u >> 10, o = r % 24, p = r / 24 | 0; for (let d = 0; d < 4; d++) { const q = at[p * 4 + d]; if (q < 0 || cr[q] >= 0 && c >> cr[q] & 1) continue; let z = ROLL[o][d], n = m; if (dk[q]) z = YAW[z][dk[q] > 0 ? 0 : 1]; if (gl[q] && gf[q] === DOWN[z]) n |= gl[q]; const w = ((q * 24 + z) * 32 + n) * 32 + (cr[p] >= 0 ? c | 1 << cr[p] : c); if (P[w] !== -1) continue; P[w] = u * 4 + d; Q[t++] = w; if (n === all) { const out = []; for (let x = w; P[x] !== -2; x = P[x] >> 2) out.unshift(P[x] & 3); path.seen = t; return out; } } } path.seen = t; return null;
}
export const hint = (st, s) => path(st, s)?.[0] ?? null;
