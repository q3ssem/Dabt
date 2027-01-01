// The things that the taxi carries, painted (loads.webp), and the small round signs drawn by code.
import * as ink from '../../engines/ink/1.js';
const INK = '#2a1a12';
const AT = { bread: 0, flowers: 1, fruit: 2, parcel: 3, bags: 4, chairs: 5 }; let sheet = null;
export const pack = i => { sheet = i; };
/** a thing of that kind, size points across */
export function good(g, kind, x, y, size) { if (sheet) g.drawImage(sheet, AT[kind] * 144, 0, 144, 144, x - size / 2, y - size / 2, size, size); }
/** a small round sign: gas, solo, bags, or a number */
export function badge(g, what, x, y, r, c) {
  g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = r * .3; g.strokeStyle = INK; g.stroke(); g.lineWidth = r * .15; g.strokeStyle = '#fff6e0'; g.stroke();
  if (what === 'bags' && sheet) { good(g, 'bags', 0, 0, r * 1.75); return g.restore(); }
  if (typeof what === 'number') { ink.text(g, String(what), 0, .5, r * 1.25, '#fff6e0'); return g.restore(); } const k = r / 20; g.scale(k, k); g.fillStyle = g.strokeStyle = '#fff6e0'; g.lineJoin = g.lineCap = 'round';
  if (what === 'gas') { g.beginPath(); g.roundRect(-10, -12, 14, 24, 3); g.fill(); g.fillStyle = c; g.fillRect(-7, -8.500, 8, 6.500); g.lineWidth = 2.8; g.beginPath(); g.moveTo(4, 1); g.quadraticCurveTo(8, 1, 8, 5); g.lineTo(8, 7); g.quadraticCurveTo(10.500, 11, 12, 7); g.lineTo(12, -4); g.lineTo(8, -9); g.stroke(); }
  else if (what === 'solo') { g.beginPath(); g.arc(0, -6, 5.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(-9, 12); g.quadraticCurveTo(-9, 1, 0, 1); g.quadraticCurveTo(9, 1, 9, 12); g.closePath(); g.fill(); }
  else { g.beginPath(); g.roundRect(-11, -5, 22, 16, 3); g.fill(); g.lineWidth = 2.8; g.beginPath(); g.moveTo(-4.500, -5); g.lineTo(-4.500, -10); g.lineTo(4.500, -10); g.lineTo(4.500, -5); g.stroke(); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(-5.500, -4); g.lineTo(-5.500, 10); g.moveTo(5.500, -4); g.lineTo(5.500, 10); g.stroke(); }
  g.restore();
}
