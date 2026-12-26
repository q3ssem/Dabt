// The small picture on the front page: the harbour's drum and its bell.
const A = {}; await Promise.all(['bg', 'drum', 'bell'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
import { sky } from '../../engines/paint/1/scene.js';
export default ['port', (g, n, S) => { sky(g, { L: -70, R: 70, T: -54, B: 60, n }, -12, { sun: [-44, -34, 9], clouds: 0 }); g.imageSmoothingQuality = 'high'; g.drawImage(A.bg, 250, 850, 1100, 896, -70, -54, 140, 114); S(g, -18, 14, 1, g => g.drawImage(A.drum, -44, -44, 88, 88)); S(g, 40, -8, 1, g => g.drawImage(A.bell, -27, -27, 54, 54), .2); }];
