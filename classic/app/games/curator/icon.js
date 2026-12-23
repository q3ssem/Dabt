// The small picture on the front page.
import { wood, hollow } from '../../engines/paint/1/kit.js';
import { thing } from '../../engines/paint/1/things.js';
export default ['shop', (g, n, S) => { g.fillStyle = '#b9a27c'; g.fillRect(-70, -54, 140, 92); wood(g, -50, -46, 100, 80, '#8a5432', { r: 4 }); for (let i = 0; i < 6; i++) hollow(g, -43 + (i % 3) * 30, -40 + (i / 3 | 0) * 36, 26, 32, 3, '#4a2c20'); [{ k: 'crown' }, null, { k: 'shell' }, { k: 'compass' }, { k: 'dallah' }, null].forEach((v, i) => v && thing(g, v, -30 + (i % 3) * 30, -24 + (i / 3 | 0) * 36, 24)); }];
