// مكعب الحبر: القواعد. s = { p: الخانة, o: الاتجاه من 24, k: حبر كل وجه من الستة (0 أبيض), m: النقوش المطبوعة }
// المرحلة: hole فراغ، pool برك حبر [خانة، لون]، seal خانات النقوش ولون النقش i هو i+1، bridge جسور [خانة، نقش] ترتفع حين يُطبع نقشها.
export const W = 6, H = 9, N = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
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
/** لكل اتجاه من 24: أي وجه ينظر إلى أعلى، أسفل، شمال، جنوب، شرق، غرب */
const DIRS = [[0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0]], LOOK = ORI.map(m => DIRS.map(d => FACE.findIndex(f => turn(m, f[0]).every((v, i) => v === d[i]))));
export const step = (p, d) => { const x = p % W + DX[d], y = (p / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
export const bridge = (st, p) => st.bridge.find(b => b[0] === p);
export const floor = (st, s, p) => { if (p < 0 || st.hole.includes(p)) return false; const b = bridge(st, p); return !b || (s.m >> b[1] & 1) === 1; };
export const fresh = st => ({ p: st.p, o: 0, k: [0, 0, 0, 0, 0, 0], m: 0 });
/** دحرجة نحو d: الوجه الذي يهبط على بركة يأخذ لونها، والذي يهبط على نقش بلونه يطبعه ويفرغ */
export function apply(st, s, d) { const p = step(s.p, d); if (!floor(st, s, p)) return null; const o = ROLL[s.o][d], f = DOWN[o], q = st.pool.find(z => z[0] === p), i = st.seal.indexOf(p); let k = s.k, m = s.m; if (q && k[f] !== q[1]) { k = k.slice(); k[f] = q[1]; } else if (i >= 0 && !(m >> i & 1) && k[f] === i + 1) { k = k.slice(); k[f] = 0; m |= 1 << i; } return { p, o, k, m }; }
export const moves = (st, s) => [0, 1, 2, 3].map(m => ({ m, s: apply(st, s, m) })).filter(x => x.s);
export const won = (st, s) => s.m === (1 << st.seal.length) - 1;
/** المفتاح بحبر الجهات لا بأسماء الأوجه: وضعان متشابهان في العين وضع واحد */
export const key = s => { let k = 0; for (let i = 5; i >= 0; i--) k = k * 4 + s.k[LOOK[s.o][i]]; return (s.p * 4096 + k) * 8 + s.m; };
const FROM = [[3, 2, 0, 1, 4, 5], [5, 4, 2, 3, 0, 1], [2, 3, 1, 0, 4, 5], [4, 5, 2, 3, 1, 0]]; let T = null, P = null, Q = null; const SIZE = N * 4096 * 8;
/** أقصر طريق من وضع ما، ببحث كامل على جداول مرقّمة. يعيد الدحرجات أو null */
export function path(st, s) {
  if (!T) { T = FROM.map(f => Int16Array.from({ length: 4096 }, (_, k) => f.reduce((o, j, i) => o | (k >> 2 * j & 3) << 2 * i, 0))); P = new Int32Array(SIZE); Q = new Int32Array(SIZE); } P.fill(-1); const at = new Int8Array(N * 4).fill(-1), br = new Int8Array(N).fill(-1), pl = new Int8Array(N), sl = new Int8Array(N).fill(-1), all = (1 << st.seal.length) - 1; for (let p = 0; p < N; p++) for (let d = 0; d < 4; d++) { const q = step(p, d); at[p * 4 + d] = q >= 0 && !st.hole.includes(q) ? q : -1; } st.bridge.forEach(([p, i]) => { br[p] = i; }); st.pool.forEach(([p, c]) => { pl[p] = c; }); st.seal.forEach((p, i) => { sl[p] = i; });
  if (won(st, s)) return []; let h = 0, t = 0; const s0 = key(s); P[s0] = -2; Q[t++] = s0;
  while (h < t) { const u = Q[h++], m = u & 7, k = u >> 3 & 4095, p = u >> 15; for (let d = 0; d < 4; d++) { const q = at[p * 4 + d]; if (q < 0 || br[q] >= 0 && !(m >> br[q] & 1)) continue; let f = T[d][k], n = m; const b = f >> 2 & 3; if (pl[q]) f = f & ~12 | pl[q] << 2; else if (sl[q] >= 0 && !(m >> sl[q] & 1) && b === sl[q] + 1) { n |= 1 << sl[q]; f &= ~12; } const w = (q * 4096 + f) * 8 + n; if (P[w] !== -1) continue; P[w] = u * 4 + d; Q[t++] = w; if (n === all) { path.seen = t; const o = []; for (let x = w; P[x] !== -2; x = P[x] >> 2) o.unshift(P[x] & 3); return o; } } } path.seen = t; return null;
}
export const hint = (st, s) => path(st, s)?.[0] ?? null;
