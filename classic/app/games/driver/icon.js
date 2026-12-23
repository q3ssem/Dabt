// The small picture on the front page.
import { poly } from '../../engines/paint/1/kit.js';
import { carBack } from '../../engines/paint/1/scene.js';
import { rr, line, disc, shape, PAINTS } from '../../engines/paint/1/play.js';
export default ['street', (g, n, S) => { poly(g, [[-8, 20], [8, 20], [52, 58], [-52, 58]], '#8b7a70', 2.2); S(g, 2, 42, .56, g => carBack(g, '#c8452e')); rr(g, 44, -8, 4, 32, 1); g.fillStyle = '#c9c2b4'; g.fill(); line(g, 1.4); disc(g, 46, -16, 14, 14, '#fbf2dc', 2.2); shape(g, 'star', 46, -16, 7, PAINTS[3], 1.6); }];
