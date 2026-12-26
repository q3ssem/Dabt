// The small picture on the front page: two shelves of the painted cabinet, and one thing with a ring of doubt around it.
import { props, thing, piece } from '../../engines/props/1.js';
import { rr, line } from '../../engines/paint/1/play.js';
import { shade } from '../../engines/paint/1/kit.js';
await props('thing_cup', 'thing_dallah', 'thing_pot', 'thing_crown', 'shelf'); const bg = new Image(); bg.src = new URL('./art/bg.webp', import.meta.url).href; await bg.decode();
export default ['house', (g, n) => { g.imageSmoothingQuality = 'high'; g.drawImage(bg, 100, 300, 1200, 940, -66, -52, 132, 103.4); for (const y of [2, 43]) piece(g, 'shelf', 0, y + 4, 109, 6); for (const [k, c, x, y, s] of [['cup', 'red', -27, 2, 34], ['dallah', undefined, 25, 2, 36], ['pot', 'teal', -27, 43, 36], ['crown', undefined, 25, 43, 34]]) { shade(g, x, y, 13, 2.4, .5); thing(g, { k, c }, x, y - s / 2 + 1, s); } rr(g, 5, -35, 40, 38, 7); g.setLineDash([5, 4]); line(g, 3.4, '#ffcf5c'); g.setLineDash([]); }];
