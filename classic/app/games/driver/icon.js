// The small picture on the front page: the new car from behind on its road, by day and by night, from the game's own pictures.
import { glow } from '../../engines/paint/1/kit.js';
const A = {}; await Promise.all(['bg', 'far', 'mid', 'near', 'road', 'line', 'car', 'car_lit', 'luggage', 'plate', 'post'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
const Y = -14, wide = y => 7 + (y - Y) * .92; // the skyline, and half the road's width at a height
export default ['house', (g, n) => {
  g.imageSmoothingQuality = 'high'; const l = g.createLinearGradient(0, -56, 0, Y); l.addColorStop(0, n ? '#26356f' : '#5fb4c6'); l.addColorStop(1, n ? '#8f7fae' : '#fbe3b4'); g.fillStyle = l; g.fillRect(-70, -54, 140, 110);
  for (const [k, h, y] of [['far', 160, -30], ['mid', 296, -20], ['near', 231, Y + 1]]) { const s = 7.4; g.drawImage(A[k], 980, 0, 1036, h, -70, y - h / s, 140, h / s); }
  g.drawImage(A.bg, 180, 0, 1040, 550, -70, Y, 140, 74);
  for (let y = Y; y < 58; y += .5) { const w = wide(y), v = 900 * Math.sqrt((y - Y) / 74) % 760; g.drawImage(A.road, 0, v, 768, 6, -w, y, w * 2, .7); }
  g.fillStyle = 'rgba(206,168,124,.2)'; g.strokeStyle = 'rgba(58,40,30,.75)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-wide(Y), Y); g.lineTo(-wide(58), 58); g.lineTo(wide(58), 58); g.lineTo(wide(Y), Y); g.fill(); g.stroke();
  for (const [y, h, w] of [[Y + 3, 5, 1.2], [Y + 12, 7, 2]]) g.drawImage(A.line, 8, 4, 57, 303, -w / 2, y, w, h);
  if (n) { g.fillStyle = 'rgba(30,36,92,.42)'; g.fillRect(-70, -54, 140, 110); g.globalCompositeOperation = 'lighter'; glow(g, -14, 4, 22, '#ffdc9c', .4); glow(g, 14, 4, 22, '#ffdc9c', .4); for (const [x, y] of [[1285, 80], [1368, 77], [1206, 103], [1415, 140]]) glow(g, (x - 980) / 7.4 - 70, -60 + y / 7.4, 3.4, '#ffbf66', 1); g.globalCompositeOperation = 'source-over'; }
  g.drawImage(A.post, 5, 6, 57, 361, 42.5, -13, 5, 37); g.drawImage(A.plate, 10, 6, 299, 309, 32, -31, 26, 26.9); g.beginPath(); g.arc(45, -17.6, 6.4, 0, 7); g.fillStyle = '#c8452e'; g.fill(); g.lineWidth = 1.2; g.stroke();
  const s = 72 / 576; g.save(); g.translate(-3, 44); g.fillStyle = 'rgba(28,14,10,.45)'; g.beginPath(); g.ellipse(0, -1, 40, 5, 0, 0, 7); g.fill(); g.drawImage(A[n ? 'car_lit' : 'car'], -320 * s, -547 * s, 640 * s, 573 * s); g.drawImage(A.luggage, -206.5 * s, (62 - 190 - 547) * s, 413 * s, 200 * s); if (n) { g.globalCompositeOperation = 'lighter'; for (const x of [97, 546]) glow(g, (x - 320) * s, (343 - 547) * s, 10, '#ff5a36', .6); } g.restore();
}];
