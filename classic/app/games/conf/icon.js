// The small picture on the front page: two jars of sweets, and the question between them.
const A = {}; await Promise.all(['bg', 'jar', 'ball'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
import { PAINTS } from '../../engines/paint/1/play.js';
import { rng } from '../../engines/paint/1/kit.js';
import { text1 } from '../../engines/paint/1/icon.js';
import { tint } from '../../engines/hand/1.js';
let balls;
export default ['shop', (g, n) => { balls ||= PAINTS.map(c => tint(A.ball, c)); g.imageSmoothingQuality = 'high'; g.drawImage(A.bg, 250, 560, 900, 733, -70, -54, 140, 114); const R = rng(4), k = .148; for (const [x, n] of [[-35, 9], [35, 17]]) { const jar = () => g.drawImage(A.jar, x - 216 * k, -39, 432 * k, 608 * k); jar(); g.fillStyle = 'rgba(28,42,52,.7)'; g.beginPath(); g.roundRect(x - 25, -11, 50, 51, 9); g.fill(); for (let i = 0; i < n; i++) g.drawImage(balls[i % 6], x - 23.5 + (i % 4) * 11.6 + (i >> 2 & 1) * 2, 28 - (i >> 2) * 9.6 - R() * 1.5, 11.5, 11.5); g.globalAlpha = .22; jar(); g.globalAlpha = 1; } text1(g, '؟', 0, -30, 34); }];
