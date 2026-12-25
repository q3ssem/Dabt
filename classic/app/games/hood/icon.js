// The small picture on the front page: the game's own painted ground and pieces.
import { view } from '../../engines/paint/1/badge.js';
export default await view(import.meta.url, ['bg', 700, 1330, 7], [['wall', 0, 16, 60], ['roof_1', 0, -30, 76, 0, '#3a73ad'], ['window_1', 0, -5, 32, 0, '#e0a63c'], ['door_1', 0, 31, 26, 0, '#c8452e']]);
