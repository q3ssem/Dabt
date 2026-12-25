// The small picture on the front page: a painted piece of this puzzle.
import { badge } from '../../engines/paint/1/badge.js';
const both = new Image(), c = document.createElement('canvas'); both.src = new URL('./art/env_01_home.webp', import.meta.url).href; await both.decode(); c.width = both.width / 2; c.height = both.height; c.getContext('2d').drawImage(both, -both.width / 2, 0); // the wet house is the right half
export default await badge(c.toDataURL(), '#c98f62', { s: 92 });
