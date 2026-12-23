// The small picture on the front page.
import { poly } from '../../engines/paint/1/kit.js';
import { line, disc, PAINTS, rr, shape } from '../../engines/paint/1/play.js';
const tile = (g, x, y, s, k, c) => { rr(g, x - s, y - s, s * 2, s * 2, 4); g.fillStyle = '#f7ecd2'; g.fill(); line(g, 1.8); if (k) shape(g, k, x, y, s * .58, PAINTS[c], 1.8); };
export default ['shop', (g, n, S) => { poly(g, [[-22, -52], [22, -52], [32, 42], [-32, 42]], '#4a4440', 2.4); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-23 - i * 2, -40 + i * 18); g.lineTo(23 + i * 2, -40 + i * 18); line(g, 2, 'rgba(255,240,210,.22)'); } tile(g, 0, -10, 16, 'star', 1); for (const [x, c] of [[-48, 1], [48, 0]]) { poly(g, [[x - 20, 14], [x + 20, 14], [x + 15, 50], [x - 15, 50]], '#a8693c', 2.2); disc(g, x, 33, 8, 8, PAINTS[c], 1.8); } }];
