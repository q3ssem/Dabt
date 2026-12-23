// The small picture on the front page.
import { wash, rr, disc, PAINTS, line } from '../../engines/paint/1/play.js';
import { rng, wood } from '../../engines/paint/1/kit.js';
import { text1 } from '../../engines/paint/1/icon.js';
export default ['shop', (g, n, S) => { g.fillStyle = wash(g, '#8a7a94', -70, -54, 140, 100); g.fillRect(-70, -54, 140, 92); const R = rng(4); for (const [x, n] of [[-30, 9], [32, 15]]) { rr(g, x - 22, -24, 44, 60, 12); g.fillStyle = 'rgba(38,58,66,.7)'; g.fill(); for (let i = 0; i < n; i++) disc(g, x - 14 + R() * 28, -12 + R() * 42, 4, 4, PAINTS[i % 6], 1.1); rr(g, x - 22, -24, 44, 60, 12); line(g, 2.4); wood(g, x - 16, -34, 32, 11, '#a87443', { r: 3, up: false }); } text1(g, '؟', 0, -28, 32); }];
