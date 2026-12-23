// The small picture on the front page.
import { poly } from '../../engines/paint/1/kit.js';
import { disc } from '../../engines/paint/1/play.js';
export default ['shop', (g, n, S) => { g.fillStyle = '#2f6a66'; g.fillRect(-70, -54, 140, 114); poly(g, [[-38, -34], [38, -34], [38, 42], [-38, 42]], '#f7ecd2', 2.4); poly(g, [[0, -34], [38, -34], [38, 4]], '#2f6a66', 0); poly(g, [[0, -34], [0, 4], [38, 4]], '#d98a5a', 2.4); for (const [x, y] of [[-18, -14], [-18, 24], [14, -8]]) disc(g, x, y, 5.5, 5.5, '#1f4a48', 2); }];
