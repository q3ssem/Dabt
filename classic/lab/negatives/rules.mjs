// غرفة التحميض: القواعد. ألواح زجاج متراكبة، s[لوح] = [x, y] إزاحته عن موضع التطابق، من -3 إلى 3.
// المرحلة: grip الألواح التي لها مقبض، وغيرها لا يتحرك إلا مجرورًا. slot[i] خانات الشق في اللوح i+1 الذي يتحرك فيه مسمار اللوح i، وهي الإزاحات المسموحة بينهما. إن بلغ المسمار طرف شقه جرّ اللوح الآخر معه.
export const B = 3, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const fresh = st => st.at.map(a => a.slice());
const fits = (sl, a, b) => sl.some(q => q[0] === a[0] - b[0] && q[1] === a[1] - b[1]);
/** خطوة للوح i. يعيد [الأوضاع, قائمة الألواح التي تحركت] أو null إن منعها الإطار */
export function step(st, s, i, d) {
  const o = s.map(a => a.slice()), go = [i]; o[i][0] += DX[d]; o[i][1] += DY[d];
  for (let k = i + 1; k < s.length && !fits(st.slot[k - 1], o[k - 1], o[k]); k++) { o[k][0] += DX[d]; o[k][1] += DY[d]; go.push(k); } for (let k = i - 1; k >= 0 && !fits(st.slot[k], o[k], o[k + 1]); k--) { o[k][0] += DX[d]; o[k][1] += DY[d]; go.push(k); }
  return o.some(a => Math.abs(a[0]) > B || Math.abs(a[1]) > B) ? null : [o, go];
}
export const key = s => s.map(a => (a[0] + B) * 7 + a[1] + B).map(v => String.fromCharCode(65 + v)).join('');
/** النقلة دفعة لوح واحد في اتجاه واحد مهما طالت: m = [اللوح, الاتجاه, الخطوات] */
export const apply = (st, s, [i, d, n]) => { for (; n-- && s;) s = step(st, s, i, d)?.[0] ?? null; return s; };
export const moves = (st, s) => { const o = []; for (const i of st.grip) for (let d = 0; d < 4; d++) { let z = s; for (let n = 1; n < 7; n++) { const t = step(st, z, i, d); if (!t) break; z = t[0]; o.push({ m: [i, d, n], s: z }); } } return o; };
export const won = (st, s) => s.every(a => !a[0] && !a[1]);
