// The small picture on the front page: the painted sticker of this puzzle.
import { badge } from '../../engines/paint/1/badge.js';
export default await badge(new URL('./badge.webp', import.meta.url).href, '#7a5a3a', { s: 94 });
