// The small picture on the front page.
import { box, hollow } from '../../engines/paint/1/kit.js';
import { disc, glow, rr, line, shape, PAINTS } from '../../engines/paint/1/play.js';
const tile = (g, x, y, s, k, c) => { rr(g, x - s, y - s, s * 2, s * 2, 4); g.fillStyle = '#f7ecd2'; g.fill(); line(g, 1.8); if (k) shape(g, k, x, y, s * .58, PAINTS[c], 1.8); };
export default ['house', (g, n, S) => { box(g, -46, -36, 92, 74, 10, '#3f6f78', 2.6); hollow(g, -22, -4, 44, 32, 4, '#1f1613'); disc(g, 24, -20, 9, 9, '#58d07a', 2.2); disc(g, -24, -20, 9, 9, '#7a2a20', 2.2); glow(g, 24, -20, 24, '#7dffa0', .7); tile(g, 0, 14, 13, 'star', 0); }];
