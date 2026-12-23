// The small picture on the front page.
import { rr, line } from '../../engines/paint/1/play.js';
import { roofTop, carTop } from '../../engines/paint/1/scene.js';
export default ['street', (g, n, S) => { g.fillStyle = '#a5917c'; g.fillRect(-70, -54, 140, 114); for (const [x, y, c, k] of [[-42, -30, '#c0593c', 0], [42, -30, '#b98a4e', 0], [-42, 36, '#a8674a', 2], [42, 36, '#c0593c', 0]]) { rr(g, x - 23, y - 21, 46, 42, 5); g.fillStyle = '#dcc096'; g.fill(); line(g, 1.6); roofTop(g, x, y, 32, c, k); } g.beginPath(); g.moveTo(0, 56); g.lineTo(0, 3); g.lineTo(60, 3); g.setLineDash([5, 6]); line(g, 4, '#ffe28a'); g.setLineDash([]); S(g, 0, 24, .72, g => carTop(g, '#c8452e')); }];
