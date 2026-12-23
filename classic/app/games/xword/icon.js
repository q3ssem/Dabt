// The small picture on the front page.
import { wood } from '../../engines/paint/1/kit.js';
import { rr, line } from '../../engines/paint/1/play.js';
import { text1 } from '../../engines/paint/1/icon.js';
export default ['light', (g, n, S) => { wood(g, -72, -56, 144, 120, '#7a4a30', { r: 0 }); S(g, 0, 2, 1, g => { rr(g, -48, -42, 96, 84, 2); g.fillStyle = '#f0e6cc'; g.fill(); line(g, 2.2); const L = { '2,0': 'ق', '2,1': 'م', '2,2': 'ر', '1,1': 'ج', '3,1': 'ل', '1,2': 'ب', '3,2': 'ح' }; for (const [x, y] of [[2, 0], [2, 1], [2, 2], [1, 1], [3, 1], [1, 2], [3, 2], [0, 1]]) { g.beginPath(); g.rect(-40 + x * 20, -28 + y * 20, 20, 20); g.fillStyle = L[x + ',' + y] ? '#fffaf0' : '#ffd76a'; g.fill(); line(g, 1.6); if (L[x + ',' + y]) text1(g, L[x + ',' + y], -30 + x * 20, -18 + y * 20, 14); } }, -.06); }];
