// The small picture on the front page.
import { wood, hollow } from '../../engines/paint/1/kit.js';
import { thing } from '../../engines/paint/1/things.js';
import { rr, line } from '../../engines/paint/1/play.js';
export default ['house', (g, n, S) => { wood(g, -58, -44, 116, 92, '#8a5432', { r: 4 }); hollow(g, -51, -38, 102, 80, 3, '#5a3826'); for (const y of [0, 38]) wood(g, -51, y, 102, 5, '#a8693c', { r: 1, up: false }); thing(g, { k: 'cup', c: 'red' }, -28, -17, 32); thing(g, { k: 'dallah' }, 24, -17, 34); thing(g, { k: 'pot', c: 'teal' }, -28, 21, 34); thing(g, { k: 'crown' }, 24, 22, 32); rr(g, 5, -36, 38, 37, 7); g.setLineDash([5, 4]); line(g, 3.4, '#ffcf5c'); g.setLineDash([]); }];
