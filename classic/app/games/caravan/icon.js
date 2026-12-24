// The small picture on the front page: the boy and his camel.
import { badge } from '../../engines/paint/1/badge.js';
import { AT } from './pieces.js';
const all = new Image(), c = document.createElement('canvas'), [x, y, w, h] = AT.hero_move; all.src = new URL('./art/pieces.webp', import.meta.url).href; await all.decode(); c.width = w; c.height = h; c.getContext('2d').drawImage(all, -x, -y);
export default await badge(c.toDataURL(), '#e2a35c', { s: 96 });
