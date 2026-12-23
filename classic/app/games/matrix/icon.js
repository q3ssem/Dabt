// The small picture on the front page.
import { wood } from '../../engines/paint/1/kit.js';
import { rr, line, shape, PAINTS } from '../../engines/paint/1/play.js';
const tile = (g, x, y, s, k, c) => { rr(g, x - s, y - s, s * 2, s * 2, 4); g.fillStyle = '#f7ecd2'; g.fill(); line(g, 1.8); if (k) shape(g, k, x, y, s * .58, PAINTS[c], 1.8); };
export default ['shop', (g, n, S) => { wood(g, -50, -48, 100, 100, '#7a4a2e', { r: 5 }); for (let i = 0; i < 9; i++) { const x = -30 + (i % 3) * 30, y = -28 + (i / 3 | 0) * 30; if (i === 6) { rr(g, x - 13, y - 13, 26, 26, 4); g.setLineDash([4, 4]); line(g, 2.6, '#ffcf5c'); g.setLineDash([]); } else tile(g, x, y, 13, ['drop', 'star', 'tri'][(i + (i / 3 | 0)) % 3], [0, 1, 3][i % 3]); } }];
