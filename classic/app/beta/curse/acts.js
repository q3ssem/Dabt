// What a body does with hands and feet when the ground is not flat: up a low edge, up a high one, on a ladder, on a rope, and down again.
// make(kind, o) gives { T, at(u) }: for u from 0 to 1 where the body is on the picture, how far the hips sink, the lean, and where every hand and foot holds on. Everything in the picture's own points.
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
/** keys: [[time, value…], …]; softly from one to the next */
const key = (K, u) => { if (u <= K[0][0]) return K[0].slice(1); for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const [a, ...p] = K[i - 1], [b, ...q] = K[i], e = ease((u - a) / (b - a)); return p.map((v, j) => v + (q[j] - v) * e); } return K[K.length - 1].slice(1); };
/** a foot from hold to hold, lifted in an arc between them: [[leaves, arrives, x, y, arc], …] */
const step = (from, H, u) => { let p = from; for (const [a, b, x, y, arc = 8] of H) { if (u <= a) return [...p, 0]; if (u < b) { const e = ease((u - a) / (b - a)); return [p[0] + (x - p[0]) * e, p[1] + (y - p[1]) * e - Math.sin(Math.PI * e) * arc, Math.sin(Math.PI * e) * .35]; } p = [x, y]; } return [...p, 0]; };
const on = (u, a, b, c, d) => u < a || u > d ? 0 : u < b ? ease((u - a) / (b - a)) : u > c ? ease((d - u) / (d - c)) : 1;
/** from, to: where he stands before and after. edge: the lip he holds. z: his size there. side: 1 the wall is to the right, -1 to the left */
export function make(kind, { from: [x0, y0], to: [x1, y1], edge, z, side = 1, rung = 13 }) {
  const H = y0 - y1, s = side, E = edge || [x1, y1];
  if (kind === 'low') return { T: 1.15, dir: s > 0 ? 0 : Math.PI, at: u => {
    const [x, y, d, l] = key([[0, x0, y0, 0, 0], [.2, x0 - s * 2, y0, 7, .05], [.42, E[0] - s * 5, y0 - H * .3, 9, .26], [.68, E[0] + s * 10, y1 + 3, 11, .24], [.86, x1 - s * 3, y1, 5, .08], [1, x1, y1, 0, 0]], u);
    return { x, y, drop: d * z, lean: l, hands: { N: [E[0] + s * 9, E[1] + 1, on(u, .08, .26, .5, .7)], F: [E[0] + s * 14, E[1] - 2, on(u, .12, .3, .46, .64)] }, feet: { N: step([x0, y0], [[.14, .36, E[0] + s * 15, E[1] + 5, 12], [.86, .98, x1, y1, 3]], u), F: step([x0, y0], [[.42, .8, x1, y1, 11]], u) } }; } };
  if (kind === 'high') return { T: 2.3, dir: s > 0 ? 0 : Math.PI, at: u => {
    const [x, y, d, l] = key([[0, x0, y0, 0, 0], [.13, x0, y0, 12, .04], [.24, E[0] - s * 25, y0 - 7, 0, -.03], [.4, E[0] - s * 25, y0 - H * .26, 6, -.02], [.56, E[0] - s * 17, y0 - H * .54, 10, .14], [.71, E[0] + s * 1, y0 - H * .84, 13, .42], [.84, E[0] + s * 11, y1 + 2, 20, .34], [1, x1, y1, 0, 0]], u);
    return { x, y, drop: d * z, lean: l, hands: { N: [E[0] + s * 6, E[1] + 1, on(u, .08, .21, .76, .9)], F: [E[0] + s * 9, E[1] - 3, on(u, .06, .19, .72, .86)] }, feet: { N: step([x0, y0], [[.24, .36, E[0] - s * 3, y0 - H * .3, 4], [.46, .56, E[0] - s * 3, y0 - H * .52, 4], [.62, .8, E[0] + s * 16, y1 + 2, 16], [.92, 1, x1, y1, 2]], u), F: step([x0, y0], [[.34, .45, E[0] - s * 3, y0 - H * .16, 4], [.55, .66, E[0] - s * 3, y0 - H * .46, 4], [.68, .75, E[0] - s * 3, y0 - H * .74, 3], [.79, .95, x1, y1, 9]], u) } }; } };
  if (kind === 'off') return { T: .95, dir: s > 0 ? 0 : Math.PI, at: u => { // down a low edge, the foot feeling for the ground first
    const [x, y, d, l] = key([[0, x0, y0, 0, 0], [.22, x0 + s * 4, y0, 9, .03], [.5, (x0 + x1) / 2, y0 - H * .45, 13, .06], [.72, x1 - s * 3, y1, 13, .1], [1, x1, y1, 0, 0]], u);
    return { x, y, drop: d * z, lean: l, hands: {}, feet: { N: step([x0, y0], [[.08, .5, x1 + s * 4, y1, 6], [.9, 1, x1, y1, 2]], u), F: step([x0, y0], [[.54, .9, x1, y1, 9]], u) } }; } };
  // ladder and rope: hand over hand; c counts the rungs climbed, each limb holds for one while its fellow moves
  const rope = kind === 'rope', n = H / rung, hold = (c, off) => { const q = (c + off) / 2, k = Math.floor(q), f = q - k; return (k + (f < .5 ? 0 : ease((f - .5) / .5))) * 2 - off; };
  return { T: Math.max(1.4, n * (rope ? .34 : .27)), dir: -Math.PI / 2, at: u => {
    const c = n * u, last = cl((u - .86) / .14, 0, 1), first = cl(u / .07, 0, 1), sw = rope ? Math.sin(c * 1.6) * 2.4 * Math.sin(Math.PI * u) : 0, X = E[0] + sw, x = x0 + (X - x0) * first + (x1 - X) * ease(last), y = y0 - c * rung, up = (rope ? 156 : 152) * z, w = rope ? 1.5 : 15 * z, limit = v => Math.max(v, E[1] - (rope ? 38 : 25)), R = v => y0 - v * rung, held = first * (1 - ease(cl((u - .9) / .1, 0, 1))), f = rope ? 2.5 : 8 * z;
    return { x, y, drop: (5 + 4 * Math.sin(Math.PI * u)) * z * (1 - last), lean: Math.sin(c * Math.PI) * .03, hands: { N: [X + w, limit(R(hold(c, 0)) - up), held], F: [X - w, limit(R(hold(c, 1)) - up), held] }, feet: { N: [x + (rope ? f : 0), Math.min(y0, Math.max(y1, R(hold(c, 1)) + (rope ? 4 : 0))), rope ? .3 : 0], F: [x - (rope ? f : 0), Math.min(y0, Math.max(y1, R(hold(c, 0)) + (rope ? 4 : 0))), rope ? .3 : 0] } }; } };
}
