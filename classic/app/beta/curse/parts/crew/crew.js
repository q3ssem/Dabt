// The crew, cut from the paintings by classic/lab/curse/crew/crew.py: each one stands in one picture, and walks from eleven, bending at shoulder, elbow, hip and knee.
const IMG = {}, get = n => IMG[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(i); }; i.onerror = () => { delete IMG[n]; no(Error(n)); }; i.src = new URL(`./art/${n}.webp`, import.meta.url).href; });
// the numbers come from the same script. Of a part: its joint in its own picture, then where that joint is on the body (across, and up from the ground), then the next joint. N is the near side, F the far one. mid: the middle of the feet
const RIG = {riwaa: { mid: 227, head: [83.2, 164.6, 219.2, 551.5], tail: [69.7, 13.9, 169.7, 573.3], torso: [112.1, 130.4, 233.5, 436.8], armN: [55.5, 26.3, 171.4, 513.7, -15.1, 98.8], armF: [37.5, 24.7, 272.2, 506.1, 16.3, 92.6], handN: [44.1, 17.6], handF: [24.4, 17.6], legN: [52.5, 16.8, 189.8, 289.8, -5.0, 115.5], legF: [55.0, 17.2, 263.8, 289.8, -2.1, 115.5], footN: [47.5, 24.4, 165.5], footF: [44.1, 23.1, 165.1], high: 722.4}, nabdh: { mid: 214, head: [65.9, 139.9, 212.1, 351.1], torso: [64.4, 125.0, 218.4, 259.6], armN: [34.4, 17.6, 178.1, 332.6, -9.2, 69.3], armF: [31.5, 17.2, 250.3, 331.0, 8.4, 69.3], handN: [29.8, 14.3], handF: [22.7, 13.9], legN: [40.7, 12.6, 185.6, 194.5, -2.9, 69.3], legF: [39.9, 12.2, 241.5, 194.5, -0.8, 69.3], footN: [38.2, 23.1, 122.6], footF: [35.3, 22.7, 122.2], high: 493.5}};
const SIZE = .224, PARTS = Object.fromEntries(Object.entries(RIG).map(([n, r]) => [n, Object.keys(r).filter(k => Array.isArray(r[k]))]));
export const loadCrew = names => Promise.all(names.flatMap(n => [n, ...PARTS[n].map(p => `${n}_${p}`)]).map(n => IMG[n] instanceof Image ? IMG[n] : get(n)));
/** one of the crew standing with the feet at zero, so high */
export const stand = (g, n, high, face = 1) => { const i = IMG[n]; if (!(i instanceof Image)) return; const h = high * 1.05, w = h * i.width / i.height; g.save(); g.scale(face, 1); g.drawImage(i, -w / 2, -high * 1.025, w, h); g.restore(); };
/** o: { step, go } as the walk of a place counts them; t: seconds, for the breath */
export function walkTo(g, n, o, t, k = 1, still = false) {
  const r = RIG[n]; if (!(IMG[n + '_footF'] instanceof Image)) return; const go = o.go, p = o.step * Math.PI, breath = still ? 0 : Math.sin(t * 2.1 + r.mid) * (1 - go), { sin, cos, max } = Math;
  // a leg swings from the hip and folds at the knee while it comes forward; the hips sink until the lower foot is on the ground
  const leg = q => ({ a: sin(q) * .36 * go - .05 * go, b: (max(0, -cos(q)) * .85 + .1) * go }), L = { N: leg(p), F: leg(p + Math.PI) };
  const deep = s => { const [, , , up, kx, ky] = r['leg' + s], { a, b } = L[s]; return up - (kx * sin(a) + ky * cos(a) + r['foot' + s][2] * cos(a + b)); }, low = -Math.min(deep('N'), deep('F'));
  const put = (p, x, y, rot) => { const [px, py] = r[p]; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(IMG[`${n}_${p}`], -px, -py); g.restore(); };
  const X = p => r[p][2] - r.mid, Y = p => -r[p][3] - low, end = (p, x, y, a) => { const [, , , , ex, ey] = r[p]; return [x + ex * cos(a) - ey * sin(a), y + ex * sin(a) + ey * cos(a)]; };
  const limb = (s, up, down, a, b, first) => { const x = X(up + s), y = Y(up + s) - (up === 'arm' ? breath * 2 : 0), e = end(up + s, x, y, a); if (first) put(down + s, ...e, a + b); put(up + s, x, y, a); if (!first) put(down + s, ...e, a + b); };
  const arm = s => { const a = -L[s].a * 1.15; limb(s, 'arm', 'hand', a + (s === 'N' ? .03 : -.03) * breath, -(max(0, -a) * .8 + .22) * go, false); };
  g.save(); g.scale(SIZE * k, SIZE * k); g.fillStyle = 'rgba(40,20,10,.28)'; g.beginPath(); g.ellipse(-8, 0, r.high * .17, r.high * .03, 0, 0, 7); g.fill();
  const lean = .035 * go, nod = sin(p * 2) * .025 * go + breath * .008, up = breath * 2;
  arm('F'); limb('F', 'leg', 'foot', L.F.a, L.F.b, true); limb('N', 'leg', 'foot', L.N.a, L.N.b, true);
  const hx = X('head') + lean * 150, hy = Y('head') - up; if (r.tail) put('tail', X('tail') + lean * 150, Y('tail') - up, .1 * go + sin(p * 2 - 1.1) * .07 * go + breath * .02);
  const head = () => put('head', hx, hy, nod), body = () => put('torso', X('torso'), Y('torso') - up * .5, lean + sin(p) * .012 * go); head(); body(); arm('N'); g.restore();
}
