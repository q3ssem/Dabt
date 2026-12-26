// house/1: the light of the hour in the five rooms of the old house by the sea, and the clock that goes. The rooms themselves are painted pictures of the games.
import { line, disc, knob, sheet } from '../../paint/1/kit.js';
import { W, EDGE } from './spots.js';
const BR = '#d9a441';
export const clock = { idle(g, t) { const a = Math.sin(t * 3.1) * .22; g.save(); g.beginPath(); g.rect(54, 310, 48, 76); g.clip(); g.translate(78, 300); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 62); line(g, 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 62); line(g, 2, BR); disc(g, 0, 66, 11, 11, BR, 1.8); g.restore(); g.fillStyle = 'rgba(200,232,232,.16)'; g.fillRect(53, 309, 50, 78); const h = t * .02; for (const [a2, l, w] of [[h - 2, 13, 3.4], [h * 12, 19, 2.4]]) { g.beginPath(); g.moveTo(78, 244); g.lineTo(78 + Math.cos(a2) * l, 244 + Math.sin(a2) * l); line(g, w); } knob(g, 78, 244, 2.6); } };
export const ROOMS = [
  { sun: [366, 300, 300], lamps: [[215, 150, 250], [366, 250, 170]] },
  { sun: [122, 280, 330], lamps: [[336, 540, 230], [120, 200, 210]] },
  { sun: [242, 220, 330], lamps: [[242, 150, 260], [94, 420, 190]] },
  { sun: [330, 200, 330], lamps: [[122, 434, 270], [330, 300, 170]] },
  { sun: [132, 236, 330], lamps: [[286, 446, 270], [120, 250, 130]] }
];
/** light as a small map laid over the whole room, moving parts and all */
export const light = (i, dark) => sheet(W, EDGE + 300, .25, g => { g.translate(0, 300); const R = ROOMS[i]; if (dark) { const l = g.createLinearGradient(0, -200, 0, EDGE); l.addColorStop(0, '#343d68'); l.addColorStop(.5, '#414a76'); l.addColorStop(1, '#3a3f62'); g.fillStyle = l; g.fillRect(0, -300, W, EDGE + 300); g.globalCompositeOperation = 'lighter'; for (const [x, y, r] of R.lamps) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,196,116,.95)'); q.addColorStop(.35, 'rgba(236,150,84,.5)'); q.addColorStop(1, 'rgba(190,110,70,0)'); g.fillStyle = q; g.fillRect(0, -300, W, EDGE + 300); } }
  else { g.fillStyle = '#d9c9b8'; g.fillRect(0, -300, W, EDGE + 300); g.globalCompositeOperation = 'lighter'; const [x, y, r] = R.sun, q = g.createRadialGradient(x, y, 0, x, y, r * 1.5); q.addColorStop(0, 'rgba(70,62,48,1)'); q.addColorStop(1, 'rgba(40,34,26,0)'); g.fillStyle = q; g.fillRect(0, -300, W, EDGE + 300); } });
