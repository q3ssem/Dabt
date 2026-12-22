// المكعب المختوم: القواعد. s = { p: الخانة, o: الاتجاه من 24, m: النقوش المختومة }
export const W = 6, H = 9, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
/** كل وجه: ناظمه ومحورا رسمه على جسم المكعب (س يمين، ص نحونا، ع أعلى) */
export const FACE = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, -1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [-1, 0, 0], [0, 0, -1]], [[1, 0, 0], [0, -1, 0], [0, 0, -1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]]];
/** دوران متجه بزاوية نحو الاتجاه d */
export const spin = ([x, y, z], d, c, s) => { const a = x * DX[d] + y * DY[d], n = a * c + z * s - a; return [x + n * DX[d], y + n * DY[d], -a * s + z * c]; };
const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; export const ORI = [I], ROLL = []; const id = new Map([[I.join('|'), 0]]);
for (let i = 0; i < ORI.length; i++) { ROLL[i] = []; for (let d = 0; d < 4; d++) { const m = ORI[i].map(v => spin(v, d, 0, 1).map(q => Math.round(q) + 0)), k = m.join('|'); if (!id.has(k)) { id.set(k, ORI.length); ORI.push(m); } ROLL[i][d] = id.get(k); } }
export const turn = (m, v) => [0, 1, 2].map(k => m[0][k] * v[0] + m[1][k] * v[1] + m[2][k] * v[2]);
export const DOWN = ORI.map(m => FACE.findIndex(f => turn(m, f[0])[2] === -1)), TOP = ORI.map(m => FACE.findIndex(f => turn(m, f[0])[2] === 1));
export const step = (p, d) => { const x = p % W + DX[d], y = (p / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
export const fresh = st => ({ p: st.p, o: st.o, m: 0 });
export const press = (st, s) => { st.goals.forEach(([p, f], i) => { if (p === s.p && f === DOWN[s.o]) s = { ...s, m: s.m | 1 << i }; }); return s; };
export const apply = (st, s, d) => { const p = step(s.p, d); return p < 0 || st.holes.includes(p) ? null : press(st, { p, o: ROLL[s.o][d], m: s.m }); };
export const moves = (st, s) => [0, 1, 2, 3].map(m => ({ m, s: apply(st, s, m) })).filter(x => x.s);
export const won = (st, s) => s.m === (1 << st.goals.length) - 1;
export const key = s => (s.p * 24 + s.o) * 16 + s.m;
