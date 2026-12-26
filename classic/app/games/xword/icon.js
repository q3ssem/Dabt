// The small picture on the front page: a corner of the crossword on its old sheet.
const A = {}; { const i = new Image(); i.src = new URL('./art/bg.webp', import.meta.url).href; await i.decode(); A.bg = i; }
import { line } from '../../engines/paint/1/play.js';
import { text1 } from '../../engines/paint/1/icon.js';
export default ['light', (g, n, S) => { g.imageSmoothingQuality = 'high'; g.drawImage(A.bg, 40, 240, 1320, 1075, -70, -54, 140, 114); const L = { '2,0': 'ق', '2,1': 'م', '2,2': 'ر', '1,1': 'ج', '3,1': 'ل', '1,2': 'ب', '3,2': 'ح' }, s = 25; S(g, 0, 2, 1, g => { for (const [x, y] of [[2, 0], [2, 1], [2, 2], [1, 1], [3, 1], [1, 2], [3, 2], [0, 1]]) { const c = L[x + ',' + y], X = -50 + x * s, Y = -37 + y * s; g.beginPath(); g.rect(X, Y, s, s); g.fillStyle = c ? '#fffaf0' : '#ffd76a'; g.fill(); line(g, 1.8); if (c) text1(g, c, X + s / 2, Y + s / 2, 17); } }, -.03); }];
