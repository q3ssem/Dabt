// The small picture on the front page: the game's own painted ground and pieces.
import { view } from '../../engines/paint/1/badge.js';
export default await view(import.meta.url, ['bg', 700, 1700, 7], [['map', 0, 0, 122, -.08], ['dial', 0, 0, 92], ['needle', 0, 2, 21, .6]]);
