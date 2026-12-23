// The small picture on the front page.
import { house } from '../../engines/paint/1/scene.js';
export default ['street', (g, n, S) => { const o = { n, win: 1, floors: 2 }; house(g, -56, 44, 36, 64, '#e2b98a', { ...o, roof: 1, awn: 1 }); house(g, -18, 44, 38, 70, '#ead6ac', { ...o, roof: 2, awn: 3, doorC: '#8a4a2c' }); house(g, 22, 44, 36, 60, '#dba987', { ...o, roof: 0, awn: 2 }); }];
