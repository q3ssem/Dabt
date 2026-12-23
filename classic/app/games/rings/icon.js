// The small picture on the front page.
import { disc, INK } from '../../engines/paint/1/play.js';
import { TAU } from '../../engines/math/1.js';
import { poly } from '../../engines/paint/1/kit.js';
export default ['port', (g, n, S) => { g.fillStyle = '#7f6a58'; g.fillRect(-70, -54, 140, 114); disc(g, 0, 4, 46, 46, '#5b4636', 2.6); for (const [r, a, c] of [[36, -1.3, '#cfae74'], [23, -1.6, '#d9a441']]) { g.beginPath(); g.arc(0, 4, r, a + .4, a - .4 + TAU); g.lineCap = 'butt'; g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = c; g.stroke(); } disc(g, 0, 4, 11, 11, '#ffd97a', 2.2); poly(g, [[-8, 0], [8, 0], [14, -54], [-14, -54]], 'rgba(255,232,150,.55)', 0); }];
