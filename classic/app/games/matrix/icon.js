// The small picture on the front page: nine tiles in their frame, one still missing.
const A = {}; await Promise.all([['bg', './art/bg.webp'], ['tile', '../../engines/props/1/tile.webp'], ...['drop', 'star', 'tri'].map(k => [k, `../../engines/props/1/shape_${k}.webp`])].map(async ([n, u]) => { const i = new Image(); i.src = new URL(u, import.meta.url).href; await i.decode(); A[n] = i; }));
import { line, rr, PAINTS } from '../../engines/paint/1/play.js';
import { tint } from '../../engines/hand/1.js';
const K = {};
export default ['shop', (g, n) => { g.imageSmoothingQuality = 'high'; const k = 100 / 944; g.drawImage(A.bg, 30, 250, 1340, 1090, -670 * k, 3 - 553 * k, 1340 * k, 1090 * k); for (let i = 0; i < 9; i++) { const x = -28.5 + (i % 3) * 28.5, y = -25.5 + (i / 3 | 0) * 28.5; if (i === 6) { rr(g, x - 12.5, y - 12.5, 25, 25, 4); g.setLineDash([4, 4]); line(g, 2.6, '#ffcf5c'); g.setLineDash([]); } else { const s = ['drop', 'star', 'tri'][(i + (i / 3 | 0)) % 3], c = PAINTS[[0, 1, 3][i % 3]]; g.drawImage(A.tile, x - 14, y - 14, 28, 28); g.drawImage(K[s + c] ||= tint(A[s], c), x - 9.5, y - 9.5, 19, 19); } } }];
