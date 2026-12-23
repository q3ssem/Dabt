// The small picture on the front page.
import { wood, hollow } from '../../engines/paint/1/kit.js';
import { thing } from '../../engines/paint/1/things.js';
export default ['house', (g, n, S) => { g.fillStyle = '#4f7f8a'; g.fillRect(-70, -54, 140, 114); wood(g, -50, -48, 100, 100, '#8a5432', { r: 5 }); for (let i = 0; i < 9; i++) hollow(g, -43 + (i % 3) * 30, -41 + (i / 3 | 0) * 30, 26, 26, 3, '#4a2c20'); thing(g, { k: 'bird', c: 'blue' }, 30, -28, 27); thing(g, { k: 'bird', c: 'blue' }, 0, 32, 27, 0, .45); }];
