// The small picture on the front page: the painted cabinet, and the same bird in two windows.
import { glow } from '../../engines/paint/1/kit.js';
import { props, thing } from '../../engines/props/1.js';
await props('thing_bird'); const bg = new Image(); bg.src = new URL('./art/bg.webp', import.meta.url).href; await bg.decode();
export default ['house', (g, n) => { const s = .104, at = (i, j) => [(700 + (i - 1) * 294) * s - 700 * s, (1045 + (j - 1) * 294) * s - 1045 * s - 1]; g.imageSmoothingQuality = 'high'; g.drawImage(bg, -700 * s, -1045 * s - 1, 1400 * s, 2446 * s); for (const [i, j, a] of [[2, 0, 1], [1, 2, .5]]) { const [x, y] = at(i, j); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 17, '#ffcf7a', .6 * a); g.globalCompositeOperation = 'source-over'; thing(g, { k: 'bird', c: 'blue' }, x, y, 25, 0, a); } }];
