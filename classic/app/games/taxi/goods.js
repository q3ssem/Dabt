// The things that the taxi carries and the small round signs, drawn with ink and colour by code until they are painted.
import * as ink from '../../engines/ink/1.js';
const INK = '#2a1a12', S = 64, kept = new Map();
const line = (g, w = 3) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(); }, blob = (g, x, y, a, b, c, r = 0, w = 2.6) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = c; g.fill(); line(g, w); };
const crate = g => { ink.wood(g, ink.box(-25, -3, 50, 27, 3), { c: '#b57a42', size: 9, seed: 4, ink: 2.6 }); g.beginPath(); g.moveTo(-24, 9); g.lineTo(24, 10); line(g, 2); ink.nail(g, -19, 3, 2); ink.nail(g, 19, 3, 2); };
const DRAW = {
  bread(g) { for (const [x, y, r] of [[-11, -9, -.5], [10, -10, .45], [0, -14, -.05]]) { blob(g, x, y, 9, 19, '#dc9a48', r); g.save(); g.translate(x, y); g.rotate(r); for (const k of [-9, -1, 7]) { g.beginPath(); g.moveTo(-5, k + 2); g.quadraticCurveTo(0, k - 3, 5, k - 1); g.lineWidth = 2.4; g.strokeStyle = '#f7dca4'; g.stroke(); } g.restore(); } crate(g); },
  flowers(g) { g.beginPath(); g.moveTo(-9, 24); g.lineTo(-17, -6); g.lineTo(17, -6); g.lineTo(9, 24); g.closePath(); g.fillStyle = '#d9c3ee'; g.fill(); line(g); for (const [x, y, c] of [[-13, -10, '#e8536a'], [13, -11, '#f0b42c'], [0, -19, '#f27aa6'], [0, -5, '#fff3dc']]) { for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; blob(g, x + Math.cos(a) * 5.5, y + Math.sin(a) * 5.5, 5, 4, c, a, 1.6); } blob(g, x, y, 3.4, 3.4, '#b8632c', 0, 1.4); } g.beginPath(); g.moveTo(-12, 10); g.quadraticCurveTo(0, 15, 12, 9); g.lineWidth = 4; g.strokeStyle = '#8a4fa0'; g.stroke(); },
  fruit(g) { for (const [x, y, c] of [[-14, -6, '#e2482c'], [14, -6, '#e2482c'], [0, -8, '#f0902c'], [-7, -16, '#f0b42c'], [8, -16, '#7db23c']]) { blob(g, x, y, 9, 8.6, c); g.beginPath(); g.ellipse(x - 3, y - 3, 2.4, 1.6, -.6, 0, 7); g.fillStyle = '#ffffff88'; g.fill(); } crate(g); },
  chairs(g) { g.fillStyle = '#b06a34'; for (const P of [[[-13, -24], [-8, -25], [-7, 23], [-13, 23]], [[8, -25], [13, -24], [13, 23], [7, 23]]]) { g.beginPath(); P.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); line(g, 2.6); } for (const y of [-20, -10]) { g.beginPath(); g.roundRect(-10, y, 20, 6, 2); g.fill(); line(g, 2.4); } g.beginPath(); g.moveTo(-15, 1); g.lineTo(15, 0); g.lineTo(18, 9); g.lineTo(-18, 10); g.closePath(); g.fillStyle = '#d8483a'; g.fill(); line(g, 2.8); }
};
/** a thing of that kind, size points across */
export function good(g, kind, x, y, size) { let c = kept.get(kind); if (!c) { c = document.createElement('canvas'); c.width = c.height = S * 3; const q = c.getContext('2d'); q.scale(3, 3); q.translate(S / 2, S / 2); DRAW[kind](q); kept.set(kind, c); } g.drawImage(c, x - size / 2, y - size / 2, size, size); }
/** a small round sign: gas, solo, bags, or a number */
export function badge(g, what, x, y, r, c) {
  g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = r * .3; g.strokeStyle = INK; g.stroke(); g.lineWidth = r * .15; g.strokeStyle = '#fff6e0'; g.stroke();
  if (typeof what === 'number') { ink.text(g, String(what), 0, .5, r * 1.25, '#fff6e0'); return g.restore(); } const k = r / 20; g.scale(k, k); g.fillStyle = g.strokeStyle = '#fff6e0'; g.lineJoin = g.lineCap = 'round';
  if (what === 'gas') { g.beginPath(); g.roundRect(-10, -12, 14, 24, 3); g.fill(); g.fillStyle = c; g.fillRect(-7, -8.500, 8, 6.500); g.lineWidth = 2.8; g.beginPath(); g.moveTo(4, 1); g.quadraticCurveTo(8, 1, 8, 5); g.lineTo(8, 7); g.quadraticCurveTo(10.500, 11, 12, 7); g.lineTo(12, -4); g.lineTo(8, -9); g.stroke(); }
  else if (what === 'solo') { g.beginPath(); g.arc(0, -6, 5.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(-9, 12); g.quadraticCurveTo(-9, 1, 0, 1); g.quadraticCurveTo(9, 1, 9, 12); g.closePath(); g.fill(); }
  else { g.beginPath(); g.roundRect(-11, -5, 22, 16, 3); g.fill(); g.lineWidth = 2.8; g.beginPath(); g.moveTo(-4.500, -5); g.lineTo(-4.500, -10); g.lineTo(4.500, -10); g.lineTo(4.500, -5); g.stroke(); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(-5.500, -4); g.lineTo(-5.500, 10); g.moveTo(5.500, -4); g.lineTo(5.500, 10); g.stroke(); }
  g.restore();
}
