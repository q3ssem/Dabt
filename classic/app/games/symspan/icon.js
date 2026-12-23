// The small picture on the front page.
import { wood } from '../../engines/paint/1/kit.js';
import { rr, tone, PAINTS, line, shape } from '../../engines/paint/1/play.js';
export default ['shop', (g, n, S) => { wood(g, -48, -46, 96, 96, '#7a4a2e', { r: 5 }); const c = [0, 5, 2, 1]; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const m = x < 2 ? x : 3 - x, k = c[(y * 2 + m * 3) % 4]; rr(g, -40 + x * 20, -38 + y * 20, 19, 19, 1); g.fillStyle = tone(PAINTS[k], .5); g.fill(); line(g, 1.4); shape(g, (y + m) % 2 ? 'circle' : 'star', -30.5 + x * 20, -28.5 + y * 20, 6, PAINTS[k], 1.4); } g.beginPath(); g.moveTo(0, -44); g.lineTo(0, 48); g.setLineDash([5, 4]); line(g, 2.4, '#fff6dc'); g.setLineDash([]); }];
