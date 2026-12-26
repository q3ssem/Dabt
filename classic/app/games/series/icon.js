// The small picture on the front page: beads on a thread, and the empty place of the next one.
const A = {}; await Promise.all(['bg', 'bead_1', 'bead_4'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
import { line } from '../../engines/paint/1/play.js';
import { tint } from '../../engines/hand/1.js';
let gold;
export default ['shop', (g, n) => { g.imageSmoothingQuality = 'high'; g.drawImage(A.bg, 220, 420, 900, 733, -70, -54, 140, 114); g.beginPath(); g.moveTo(-72, -14); g.bezierCurveTo(-30, 40, 20, 40, 72, -28); line(g, 5); line(g, 2.6, '#e4cf9c'); for (const [x, y, k] of [[-50, 6, 1], [-25, 20, 4], [2, 24, 1], [29, 16, 4]]) { g.fillStyle = 'rgba(8,20,24,.4)'; g.beginPath(); g.ellipse(x + 1, y + 4, 14, 13, 0, 0, 7); g.fill(); g.drawImage(k === 4 ? gold ||= tint(A.bead_4, '#e0a63c') : A.bead_1, x - 16, y - 16, 32, 32); } g.beginPath(); g.arc(54, -6, 13, 0, 7); g.fillStyle = 'rgba(16,34,42,.6)'; g.fill(); g.setLineDash([4.5, 4]); line(g, 2.8, '#ffe28a'); g.setLineDash([]); }];
