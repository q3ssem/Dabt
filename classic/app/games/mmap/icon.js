// The small picture on the front page.
import { wood } from '../../engines/paint/1/kit.js';
import { rr, wash, line, PAINTS } from '../../engines/paint/1/play.js';
export default ['street', (g, n, S) => { wood(g, -72, -56, 144, 120, '#8a5535', { r: 0, up: false }); S(g, 0, 2, 1, g => { rr(g, -36, -36, 72, 72, 3); g.fillStyle = wash(g, '#ecd7a6', -36, -36, 72, 72, .6); g.fill(); line(g, 2.2); for (const [x, y, c] of [[-20, -20, 0], [14, -22, 5], [22, 8, 0], [-8, 4, 5], [-22, 22, 0]]) { rr(g, x - 6, y - 6, 12, 12, 1); g.fillStyle = PAINTS[c]; g.fill(); line(g, 1.4); } g.beginPath(); g.moveTo(6, 14); g.lineTo(18, 26); g.moveTo(18, 14); g.lineTo(6, 26); line(g, 4.6, '#a5201a'); }, .42); }];
