// The small picture on the front page.
import { line } from '../../engines/paint/1/play.js'; import { wood, knob } from '../../engines/paint/1/kit.js'; import { crate } from '../../engines/paint/1/scene.js';
export default ['port', (g, n, S) => { wood(g, -5, -30, 10, 78, '#6d4429', { r: 2 }); S(g, 0, -26, 1, g => wood(g, -54, -4, 108, 8, '#9a6238', { r: 4, up: false }), .06); for (const [x, y, s, c] of [[-44, -6, 20, '#c08a4e'], [40, 10, 26, '#b5703e']]) { g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x, y); line(g, 2.2); crate(g, x - s / 2, y, s, s, c); } knob(g, 0, -26, 6); }];
