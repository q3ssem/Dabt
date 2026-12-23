// The small picture on the front page.
import { boat } from '../../engines/paint/1/scene.js';
export default ['port', (g, n, S) => { S(g, -26, 6, .62, g => boat(g, 1, { lamp: 1 })); S(g, 28, -4, .5, g => boat(g, 1, { hull: '#3f6f9a' })); S(g, 26, 36, .62, g => boat(g, 1)); }];
