// The small picture on the front page: the game's own painted ground and pieces.
import { view } from '../../engines/paint/1/badge.js';
export default await view(import.meta.url, ['bg', 700, 1850, 8], [['cloud_1', 40, -30, 60], ['balloon', -30, -6, 50, -.05, '#3a73ad'], ['balloon', 22, 0, 62, .05]]);
