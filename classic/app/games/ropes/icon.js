// The small picture on the front page: the painted sticker of this puzzle.
import { badge } from '../../engines/paint/1/badge.js';
export default await badge(new URL('./badge.webp', import.meta.url).href, '#a4703f', { s: 80 });
