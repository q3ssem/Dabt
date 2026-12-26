// The small picture on the front page: the majlis with its curtain drawn aside, and a golden key on the cushion.
import { props, thing } from '../../engines/props/1.js';
await props('thing_key'); const A = {}; await Promise.all(['room_2_open', 'cushion'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
export default ['house', (g, n) => { g.imageSmoothingQuality = 'high'; g.drawImage(A.room_2_open, 0, 700, 1230, 966, -70, -55, 140, 110); g.drawImage(A.cushion, 8, 14, 400, 180, -4, 18, 66, 30); thing(g, { k: 'key', c: 'gold' }, 29, 14, 38, -.2); }];
