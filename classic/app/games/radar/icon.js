// The small picture on the front page.
import { disc, shape } from '../../engines/paint/1/play.js';
const BR = '#d9a441';
export default ['port', (g, n, S) => { g.fillStyle = '#4d6e70'; g.fillRect(-70, -54, 140, 114); disc(g, 0, 2, 45, 45, BR, 2.8); disc(g, 0, 2, 37, 37, '#17594a', 2.4); g.strokeStyle = 'rgba(160,255,200,.4)'; g.lineWidth = 1.4; for (const r of [13, 25]) { g.beginPath(); g.arc(0, 2, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(0, 2); g.arc(0, 2, 36, -1.3, -.5); g.closePath(); g.fillStyle = 'rgba(140,255,180,.4)'; g.fill(); shape(g, 'tri', 14, -16, 6, '#ff6b4a', 1.5); shape(g, 'square', -16, 12, 5, '#7ff0b0', 1.5); }];
