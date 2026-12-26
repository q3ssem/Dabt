// The small picture on the front page: the car from above on its winding road, from the game's own pictures.
import { glow, shade } from '../../engines/paint/1/kit.js';
import { shape, PAINTS } from '../../engines/paint/1/play.js';
const A = {}; await Promise.all(['sand', 'road', 'line', 'car', 'plate', 'palm'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
const x = y => -10 + Math.sin(y / 34 + .3) * 13;
export default ['house', (g, n) => {
  g.imageSmoothingQuality = 'high'; g.drawImage(A.sand, 0, 0, 630, 520, -70, -56, 140, 116);
  const way = () => { g.beginPath(); for (let y = -62; y <= 66; y += 4) g.lineTo(x(y), y); }, lay = (w, c) => { way(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }, cloth = g.createPattern(A.road, 'repeat'); cloth.setTransform(new DOMMatrix().scale(.12));
  lay(60, '#dcb27a'); lay(55, 'rgba(52,34,24,.9)'); lay(52, cloth); lay(52, 'rgba(206,168,124,.2)'); for (const y of [-46, -20, 6, 32]) g.drawImage(A.line, 8, 4, 57, 303, x(y) - 1.8, y - 8, 3.6, 16);
  for (const [a, b, s] of [[-54, -28, 40], [-50, 38, 36], [54, 44, 34]]) { shade(g, a + 3, b + 4, s * .4, s * .4, .35); g.drawImage(A.palm, a - s / 2, b - s / 2, s, s); }
  if (n) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6870b4'; g.fillRect(-70, -56, 140, 116); g.globalCompositeOperation = 'source-over'; }
  g.save(); g.translate(x(6) + 1, 5); g.rotate(-.24); if (n) { g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) glow(g, s * (11 + i * 1.6), -44 - i * 8, 11 + i * 3, '#ffdc9c', .34 * (1 - i / 4.5)); g.globalCompositeOperation = 'source-over'; } shade(g, 3, 4, 21, 38, .45); g.drawImage(A.car, -20, -40, 40, 80); g.restore();
  shade(g, 44, -14, 18, 18, .4); g.drawImage(A.plate, 10, 6, 300, 309, 24, -38, 38, 39); shape(g, 'circle', 43, -18.500, 9.500, PAINTS[0], 1.6);
}];
