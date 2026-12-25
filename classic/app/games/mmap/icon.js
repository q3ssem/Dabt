// The small picture on the front page: the game's own painted ground and pieces.
import { view } from '../../engines/paint/1/badge.js';
export default await view(import.meta.url, ['bg', 700, 800, 7], [['paper', -4, 2, 88, .45], ['roof', -20, -8, 24, .45, '#3f8f8a'], ['roof', 4, 24, 24, .45, '#d3a04e'], ['palm', -26, 24, 22], ['pin', 24, -10, 32, .12]]);
