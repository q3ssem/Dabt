// The small picture on the front page.
import { awning } from '../../engines/paint/1/scene.js';
import { wood } from '../../engines/paint/1/kit.js';
import { props, thing } from '../../engines/props/1.js';
import { rr, line } from '../../engines/paint/1/play.js';
await props('things');
export default ['light', (g, n, S) => { awning(g, -62, -48, 124, 24, '#c8452e', 8); wood(g, -56, -22, 112, 72, '#8f5c38', { r: 2, up: true }); wood(g, -56, 36, 112, 7, '#b57a45', { r: 1, up: false }); thing(g, { k: 'apple', c: 'green' }, -34, 18, 34); thing(g, { k: 'hat', c: 'red' }, 0, 20, 34); thing(g, { k: 'lantern' }, 34, 16, 38); rr(g, 14, -5, 40, 43, 7); g.setLineDash([5, 4]); line(g, 3.4, '#ffcf5c'); g.setLineDash([]); }];
