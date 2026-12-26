// The small picture on the front page: two brass rings around the lamp, and its light going out through their gaps.
const A = {}; await Promise.all(['bg', 'metal', 'core'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
import { line, INK } from '../../engines/paint/1/play.js'; import { TAU } from '../../engines/math/1.js';
const UP = -Math.PI / 2;
export default ['port', (g, n) => { g.imageSmoothingQuality = 'high'; g.drawImage(A.bg, 250, 900, 900, 733, -70, -54, 140, 114); g.beginPath(); g.arc(0, 5, 48, 0, 7); g.fillStyle = '#2c140d'; g.fill(); line(g, 3);
  const l = g.createLinearGradient(0, 5, 0, -54); l.addColorStop(0, 'rgba(255,240,180,1)'); l.addColorStop(1, 'rgba(255,226,140,.65)'); g.fillStyle = l; g.beginPath(); g.moveTo(-7, 5); g.lineTo(-15, -56); g.lineTo(15, -56); g.lineTo(7, 5); g.fill();
  for (const [r, w, h, c, a] of [[45, 13, .34, '#ffe6a8', .5], [29, 12, .46, '#e09a62', 0]]) { const band = d => { g.beginPath(); g.arc(0, 5, r + d, UP + h, UP - h + TAU); g.arc(0, 5, r - w - d, UP - h + TAU, UP + h, true); g.closePath(); }; band(1.6); g.fillStyle = INK; g.fill(); g.save(); band(0); g.clip(); const k = r / 322; g.translate(0, 5); g.rotate(a); g.drawImage(A.metal, -440 * k, -427 * k, 880 * k, 880 * k); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(-50, -50, 100, 100); g.restore(); }
  g.drawImage(A.core, -15, -10, 30, 30); }];
