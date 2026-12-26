// The crew as they were painted: each one stands in one picture, and walks from six: head, body, arms and legs, turning at the joints. Their looks are approved and are not to be changed.
const IMG = {}, get = n => IMG[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(i); }; i.onerror = () => { delete IMG[n]; no(Error(n)); }; i.src = new URL(`./art/${n}.webp`, import.meta.url).href; });
const PARTS = ['head', 'torso', 'arm_l', 'arm_r', 'leg_l', 'leg_r'];
// measured on the pictures themselves, the ground at zero. s: the size in a place. hip, neck and shoulder: how high. wide: half the way between two arms and two legs. chin: where the neck is in the head's picture. back: the hair hangs behind the body
const RIG = { riwaa: { s: .265, hip: 262, foot: 24, low: 214, sh: 400, wide: 60, legs: 25, chin: 196, dx: 4, back: true }, nabdh: { s: .235, hip: 168, foot: 26, low: 128, sh: 262, wide: 56, legs: 27, chin: 250, dx: 0, back: false } };
export const loadCrew = names => Promise.all(names.flatMap(n => [n, ...PARTS.map(p => `${n}_${p}`)]).map(n => IMG[n] instanceof Image ? IMG[n] : get(n)));
export const tall = n => (RIG[n].low + IMG[n + '_torso'].height - 12 + RIG[n].chin) * RIG[n].s;
/** one of the crew standing with the feet at zero, so high */
export const stand = (g, n, high, face = 1) => { const i = IMG[n]; if (!(i instanceof Image)) return; const h = high * 384 / 366; g.save(); g.scale(face, 1); g.drawImage(i, -h * i.width / i.height / 2, -h * .977, h * i.width / i.height, h); g.restore(); };
/** o: { step, go } as the walk of a place counts them; t: seconds, for the breath */
export function walkTo(g, n, o, t, k = 1, still = false) {
  const r = RIG[n], P = p => IMG[`${n}_${p}`]; if (!(P('head') instanceof Image)) return; const s = r.s * k, a = Math.sin(o.step * Math.PI), sw = a * o.go, lift = Math.abs(Math.cos(o.step * Math.PI)) * 13 * o.go, breath = still ? 0 : Math.sin(t * 2.1 + r.low) * 3 * (1 - o.go);
  const limb = (p, x, y, rot, top) => { const i = P(p); g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(i, -i.width / 2, -top); g.restore(); };
  g.save(); g.scale(s, s); g.fillStyle = 'rgba(10,20,30,.26)'; g.beginPath(); g.ellipse(0, 4, 112, 26, 0, 0, 7); g.fill(); g.translate(0, -lift);
  limb('arm_l', -r.wide + 6, -r.sh - breath, -sw * .5 + .1, 22); limb('leg_l', -r.legs, -r.hip, sw * .42, 12); limb('leg_r', r.legs, -r.hip, -sw * .42, 12);
  const T = P('torso'), H = P('head'), head = () => g.drawImage(H, r.dx - H.width / 2 - (r.back ? 12 : 0), -r.low - T.height + 14 - r.chin - breath * 1.4, H.width, H.height); if (r.back) head(); g.save(); g.translate(0, -r.low); g.rotate(sw * .02); g.drawImage(T, -T.width / 2, -T.height - breath); g.restore(); if (!r.back) head(); limb('arm_r', r.wide - 4, -r.sh - breath, sw * .5 - .06, 22); g.restore();
}
