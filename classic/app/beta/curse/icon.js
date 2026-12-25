// The small picture on the front page. For now a cut from the plain board; its painting comes later.
import { badge } from '../../engines/paint/1/badge.js';
export default await badge(new URL('./badge.webp', import.meta.url).href, '#4db9c4', { s: 94 });
