// A stand-in picture for the front page: a letter, its wax, a brass stamp above it.
const A = {}; await Promise.all([['letter', 'thing_letter']].map(async ([n, u]) => { const i = new Image(); i.src = new URL(`../../engines/props/1/${u}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
import { line, disc, wash, rr } from '../../engines/paint/1/play.js';
export default ['street', (g, n, S) => S(g, 0, 4, 1, g => { g.drawImage(A.letter, -38, -18, 76, 76); rr(g, -7, -58, 14, 30, 5); g.fillStyle = wash(g, '#a06a3c', -7, -58, 14, 30); g.fill(); line(g, 2.4); rr(g, -21, -32, 42, 15, 4); g.fillStyle = wash(g, '#d0963c', -21, -32, 42, 15); g.fill(); line(g, 2.4); disc(g, 0, -60, 11, 10, '#7a4a2a', 2.4); }, .06)];
