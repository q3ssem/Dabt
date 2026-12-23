// The small picture on the front page.
import { line, disc, shape, PAINTS } from '../../engines/paint/1/play.js';
import { TAU } from '../../engines/math/1.js';
export default ['light', (g, n, S) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, 0); g.lineTo(s * 30, 54); line(g, 8); line(g, 5, '#8a5432'); } g.beginPath(); g.arc(0, -4, 34, 0, 7); line(g, 8); line(g, 5, '#c8703c'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, x = Math.cos(a) * 34, y = -4 + Math.sin(a) * 34; disc(g, x, y, 10, 10, i === 1 || i === 4 ? '#fbf2dc' : '#23363e', 2); if (i === 1 || i === 4) shape(g, 'tri', x, y, 5, PAINTS[0], 1.4); } shape(g, 'star', 0, -4, 9, '#f0b23a', 2); }];
