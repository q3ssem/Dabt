// The small picture on the front page: the painted wheel over the oasis, and two windows with the same star.
import { props, shape } from '../../engines/props/1.js';
import { sky } from '../../engines/paint/1/scene.js';
import { disc, PAINTS } from '../../engines/paint/1/play.js';
await props('shapes'); const A = {}; await Promise.all(['bg', 'star'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
export default ['light', (g, n) => { const s = .1, x = -699 * s, y = -1187 * s - 2; sky(g, { L: -70, R: 70, T: -54, B: 60, n }, 64, { sun: null, clouds: 0, top: n ? undefined : '#86b9cc', low: '#f4d0a0' }); g.imageSmoothingQuality = 'high'; g.drawImage(A.bg, x, y, 1400 * s, 2446 * s); for (const [a, b] of [[418, 910], [980, 910]]) { disc(g, a * s + x, b * s + y, 9.6, 9.6, '#fbf2dc', 1.4); shape(g, 'star', a * s + x, b * s + y, 6.4, PAINTS[0]); } g.drawImage(A.star, 11, 7, 188, 194, -10, -12.4, 20, 20.8); }];
