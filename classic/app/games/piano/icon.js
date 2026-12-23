// The small picture on the front page.
import { wash, rr, line, disc, PAINTS } from '../../engines/paint/1/play.js';
import { wood } from '../../engines/paint/1/kit.js';
export default ['light', (g, n, S) => { g.fillStyle = wash(g, '#6f8f8a', -70, -54, 140, 100); g.fillRect(-70, -54, 140, 114); wood(g, -58, -40, 116, 32, '#7a3f28', { r: 3, up: false }); for (let i = 0; i < 7; i++) { rr(g, -56 + i * 16, -8, 15.5, 54, 2); g.fillStyle = i === 3 ? '#ffd98a' : '#fbf4e2'; g.fill(); line(g, 1.8); disc(g, -48.2 + i * 16, 36, 4, 4, PAINTS[i % 6], 1.2); } for (const i of [0, 1, 3, 4, 5]) { rr(g, -45 + i * 16, -8, 10, 30, 1); g.fillStyle = '#3a2c28'; g.fill(); line(g, 1.6); } }];
