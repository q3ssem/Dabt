// The small picture on the front page: the game's own painted ground and pieces.
import { view } from '../../engines/paint/1/badge.js';
export default await view(import.meta.url, ['bg', 700, 600, 7], [['isle', 42, -24, 40], ['rock', -44, 30, 40], ['buoy', 46, 28, 22], ['ship', -2, 0, 66, .5]]);
