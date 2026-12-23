// The small picture on the front page.
import { wash, PAINTS, line, disc } from '../../engines/paint/1/play.js';
import { box } from '../../engines/paint/1/kit.js';
import { text1 } from '../../engines/paint/1/icon.js';
export default ['light', (g, n, S) => { const b = (x, y, s, c, t) => S(g, x, y, s, g => { g.beginPath(); g.moveTo(-11, 38); g.bezierCurveTo(-24, 28, -44, 10, -44, -18); g.bezierCurveTo(-44, -72, 44, -72, 44, -18); g.bezierCurveTo(44, 10, 24, 28, 11, 38); g.closePath(); g.fillStyle = wash(g, PAINTS[c], -44, -62, 88, 100); g.fill(); line(g, 3.4); box(g, -12, 54, 24, 18, 3, '#a8693c', 3); g.beginPath(); g.moveTo(-10, 38); g.lineTo(-8, 55); g.moveTo(10, 38); g.lineTo(8, 55); line(g, 2.4); disc(g, 0, -18, 23, 23, '#fbf2dc', 3); text1(g, t, 0, -18, 32); }); b(-30, -4, .62, 0, '3'); b(32, 6, .56, 3, '7'); }];
