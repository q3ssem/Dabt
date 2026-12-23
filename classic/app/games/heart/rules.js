// The rules alone: oil runs downhill on a rocking cradle, a weight tips it, a catch shuts the valve before the red line. No drawing, no sound, no words.
export const ARM = [-2, -1, 1, 2], REACH = 3;
export const torque = (st, L, w) => L[0] * -2 - L[1] + L[2] + L[3] * 2 + st.m * w;
/** what an open valve would do now: n units from a to b, and why it stops there. The catch shuts the valve before the needle crosses the red line */
export function flow(st, L, w, e) {
  const T = torque(st, L, w), [p, q, way] = st.pipes[e]; if (!T) return { n: 0, why: 'level' };
  const a = T > 0 ? p : q, b = T > 0 ? q : p; if (way && way !== Math.sign(T)) return { a, b, n: 0, why: 'way' };
  if (!L[a]) return { a, b, n: 0, why: 'empty' }; if (L[b] === st.cap[b]) return { a, b, n: 0, why: 'full' };
  const room = Math.floor((st.lim - Math.abs(T)) / Math.abs(ARM[b] - ARM[a])), most = Math.min(L[a], st.cap[b] - L[b]);
  return room < 1 ? { a, b, n: 0, why: 'red' } : { a, b, n: Math.min(room, most), why: room < most ? 'red' : L[a] <= st.cap[b] - L[b] ? 'empty' : 'full' };
}
export const lit = (st, L, w) => st.goal.every((g, i) => g === null || g === L[i]) && (!st.level || torque(st, L, w) === 0);
/** the shortest way to the light from here: a list of 'w2' (weight to notch 2) and 'v1' (open valve 1) */
export function route(st, L0, w0) {
  if (lit(st, L0, w0)) return []; const key = (L, w) => (((L[0] * 11 + L[1]) * 11 + L[2]) * 11 + L[3]) * 7 + w + 3, seen = new Set([key(L0, w0)]), q = [[L0, w0, null, '']];
  const add = (L, w, n, m) => { const k = key(L, w); if (seen.has(k)) return null; seen.add(k); const v = [L, w, n, m]; q.push(v); return lit(st, L, w) ? v : null; };
  for (const n of q) { const [L, w] = n; let end = null; for (let k = -REACH; k <= REACH && !end; k++) if (k !== w && Math.abs(torque(st, L, k)) <= st.lim) end = add(L, k, n, 'w' + k); for (let e = 0; e < st.pipes.length && !end; e++) { const f = flow(st, L, w, e); if (f.n) { const M = L.slice(); M[f.a] -= f.n; M[f.b] += f.n; end = add(M, w, n, 'v' + e); } } if (end) { const o = []; for (let v = end; v[2]; v = v[2]) o.unshift(v[3]); return o; } }
  return null;
}
