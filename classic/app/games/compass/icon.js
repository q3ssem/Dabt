// The small picture on the front page.
import { disc, line, knob } from '../../engines/paint/1/play.js';
import { TAU } from '../../engines/math/1.js';
import { poly } from '../../engines/paint/1/kit.js';
const BR = '#d9a441';
export default ['street', (g, n, S) => { disc(g, 0, 4, 43, 43, BR, 2.8); disc(g, 0, 4, 34, 34, '#fbf0d6', 2.2); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.beginPath(); g.moveTo(Math.cos(a) * 32, 4 + Math.sin(a) * 32); g.lineTo(Math.cos(a) * 28, 4 + Math.sin(a) * 28); line(g, i % 3 ? 1.4 : 2.6); } S(g, 0, 4, 1, g => { poly(g, [[0, -29], [7, 0], [-7, 0]], '#c4472f', 2); poly(g, [[0, 20], [7, 0], [-7, 0]], '#3d4d5c', 2); }, .7); knob(g, 0, 4, 4); }];
