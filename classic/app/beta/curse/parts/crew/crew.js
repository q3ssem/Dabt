// The crew, cut from the paintings by classic/lab/curse/crew/crew.py: each one stands in one picture, and walks from thirteen, bending at shoulder, elbow, hip, knee and ankle.
const IMG = {}, get = n => IMG[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(i); }; i.onerror = () => { delete IMG[n]; no(Error(n)); }; i.src = new URL(`./art/${n}.webp`, import.meta.url).href; });
// the numbers come from the same script. Of a part: its joint in its own picture, then where that joint is on the body (across, and up from the ground), then the next joint. N is the near side, F the far one. mid: the middle of the feet
const RIG = {riwaa: { mid: 227, head: [83.2, 164.6, 219.2, 551.5], tail: [69.7, 13.9, 169.7, 573.3], torso: [112.1, 130.4, 233.5, 436.8], armN: [55.5, 26.3, 171.4, 513.7, -15.1, 98.8], armF: [37.5, 24.7, 272.2, 506.1, 16.3, 92.6], handN: [44.1, 17.6], handF: [24.4, 17.6], legN: [52.5, 16.8, 189.8, 289.8, -5.0, 115.5], legF: [55.0, 17.2, 263.8, 289.8, -2.1, 115.5], footN: [47.5, 24.4, -7.6, 113.4], footF: [44.1, 23.1, -1.3, 113.4], high: 722.4, shoeN: [39.9, 17.8, -25.9, 37.1, 52.1], shoeF: [42.8, 18.5, -28.8, 55.2, 51.7]}, nabdh: { mid: 214, head: [65.9, 139.9, 212.1, 351.1], torso: [64.4, 125.0, 218.4, 259.6], armN: [34.4, 17.6, 178.1, 332.6, -9.2, 69.3], armF: [31.5, 17.2, 250.3, 331.0, 8.4, 69.3], handN: [29.8, 14.3], handF: [22.7, 13.9], legN: [40.7, 12.6, 185.6, 194.5, -2.9, 69.3], legF: [39.9, 12.2, 241.5, 194.5, -0.8, 69.3], footN: [38.2, 23.1, -7.6, 90.3], footF: [35.3, 22.7, -4.2, 90.3], high: 493.5, shoeN: [30.7, 16.4, -24.7, 28.3, 32.3], shoeF: [31.1, 17.0, -21.1, 42.9, 31.9]}};
const SIZE = .224, PARTS = Object.fromEntries(Object.entries(RIG).map(([n, r]) => [n, Object.keys(r).filter(k => Array.isArray(r[k]))]));
export const loadCrew = names => Promise.all(names.flatMap(n => [n, ...PARTS[n].map(p => `${n}_${p}`)]).map(n => IMG[n] instanceof Image ? IMG[n] : get(n)));
/** one of the crew standing with the feet at zero, so high */
export const stand = (g, n, high, face = 1) => { const i = IMG[n]; if (!(i instanceof Image)) return; const h = high * 1.05, w = h * i.width / i.height; g.save(); g.scale(face, 1); g.drawImage(i, -w / 2, -high * 1.025, w, h); g.restore(); };
/** how far the ground passes in half a round of the legs, for a body of size one: so the foot that stands does not slide */
export const STRIDE = { riwaa: 58, nabdh: 43 }, TALL = { riwaa: 184, nabdh: 138 };
const BODY = { riwaa: { k: 1.17, head: .9 }, nabdh: { k: 1.27, head: .93 } }; // the painting stretched a little: a taller girl, a boy who is a boy and not a dwarf
const FLAT = [[-1.571, -.2], [-1.05, 0], [.45, 0], [1.25, .3], [1.9, .62], [2.9, .25], [4.0, -.12], [4.712, -.2]]; // the slope of the sole through one round: heel first, flat, up on the toes, and free
const sole = q => { q = ((q + 1.571) % 6.283 + 6.283) % 6.283 - 1.571; let i = 1; while (i < FLAT.length - 1 && FLAT[i][0] < q) i++; const [a, x] = FLAT[i - 1], [b, y] = FLAT[i], t = (q - a) / (b - a); return x + (y - x) * t * t * (3 - 2 * t); };
/** o: { step, go } as the walk of a place counts them; t: seconds, for the breath */
export function walkTo(g, n, o, t, k = 1, still = false) {
  const r = RIG[n]; if (!(IMG[n + '_footF'] instanceof Image)) return; const go = o.go, p = o.step * Math.PI, breath = still ? 0 : Math.sin(t * 2.1 + r.mid) * (1 - go), { sin, cos, max, min } = Math, hs = BODY[n].head;
  // a leg swings from the hip and folds at the knee while it comes forward; the hips sink until the lower sole is on the ground
  const leg = q => ({ a: (sin(q) * .34 - .05) * go, b: (max(0, -cos(q)) ** 1.3 * .8 + .1) * go, c: sole(q) * go }), L = { N: leg(p), F: leg(p + Math.PI) };
  const deep = s => { const [, , , up, kx, ky] = r['leg' + s], [, , ax, ay] = r['foot' + s], [, , heel, toe, h] = r['shoe' + s], { a, b, c } = L[s], m = a + b; return up - (kx * sin(a) + ky * cos(a) + ax * sin(m) + ay * cos(m) + max(heel * sin(c), toe * sin(c)) * .8 + h * cos(c)); }, low = -min(deep('N'), deep('F'));
  const put = (p, x, y, rot, z = 1) => { const [px, py] = r[p]; g.save(); g.translate(x, y); g.rotate(rot); if (z !== 1) g.scale(z, z); g.drawImage(IMG[`${n}_${p}`], -px, -py); g.restore(); };
  const X = p => r[p][2] - r.mid, Y = p => -r[p][3] - low, swing = (x, y, ex, ey, a) => [x + ex * cos(a) - ey * sin(a), y + ex * sin(a) + ey * cos(a)];
  const step = s => { const { a, b, c } = L[s], x = X('leg' + s), y = Y('leg' + s), e = swing(x, y, r['leg' + s][4], r['leg' + s][5], a), f = swing(...e, r['foot' + s][2], r['foot' + s][3], a + b); put('foot' + s, ...e, a + b); put('shoe' + s, ...f, c); put('leg' + s, x, y, a); };
  const arm = s => { const a = -L[s].a * 1.05 + (s === 'N' ? .03 : -.03) * breath, b = -(max(0, -a) * .8 + .22) * go, x = X('arm' + s), y = Y('arm' + s) - breath * 2, e = swing(x, y, r['arm' + s][4], r['arm' + s][5], a); put('arm' + s, x, y, a); put('hand' + s, ...e, a + b); };
  const z = SIZE * k * BODY[n].k; g.save(); g.scale(z, z); g.fillStyle = 'rgba(50,25,10,.3)'; g.beginPath(); g.ellipse(-6, -3, r.high * .17, r.high * .032, 0, 0, 7); g.fill();
  const lean = .03 * go, nod = sin(p * 2) * .02 * go + breath * .008, up = breath * 2, hx = X('head') + lean * 150, hy = Y('head') - up + 4;
  arm('F'); step('F'); step('N'); if (r.tail) put('tail', hx + (X('tail') - X('head')) * hs, hy + (Y('tail') - Y('head')) * hs, .1 * go + sin(p * 2 - 1.1) * .07 * go + breath * .02, hs);
  put('head', hx, hy, nod, hs); put('torso', X('torso'), Y('torso') - up * .5, lean + sin(p) * .012 * go); arm('N'); g.restore();
}
