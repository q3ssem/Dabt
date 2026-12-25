// The small picture on the front page: the painted sign of the story.
import { badge } from '../../engines/paint/1/badge.js';
export default await badge(new URL('./parts/story/art/icon.webp', import.meta.url).href, '#3a2f5c', { s: 140 });
