// The small picture on the front page.
import { rr, line } from '../../engines/paint/1/play.js';
import { box } from '../../engines/paint/1/kit.js';
export default ['port', (g, n, S) => { const c = 21, G = [[-2, -1, '#c98f52', [[0, 0], [1, 0], [1, 1]]], [0, -1, '#b3693a', [[0, 0], [1, 0], [0, 1]]], [-2, 0, '#d9ab66', [[0, 0], [0, 1]]]]; rr(g, -48, -34, 96, 76, 4); g.fillStyle = '#6d4429'; g.fill(); line(g, 2.4); rr(g, -43, -29, 86, 66, 2); g.fillStyle = '#2c7c88'; g.fill(); for (const [x, y, k, C] of G) for (const [a, b] of C) { box(g, (x + a) * c, (y + b) * c - 8, c, c, 1, k, 1.8); } S(g, 34, 34, 1, g => { box(g, -20, -10, 40, 20, 2, '#e0b678', 2); }, -.35); }];
