// The small picture on the front page.
import { house } from '../../engines/paint/1/scene.js';
import { thing } from '../../engines/paint/1/things.js';
export default ['house', (g, n, S) => { house(g, -40, 48, 80, 66, '#ead6ac', { n, roof: 1, win: 2, floors: 2, door: 0 }); thing(g, { k: 'key', c: 'gold' }, 42, 26, 40, -.2); }];
