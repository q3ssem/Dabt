// The city: 24 blocks of pictures, four across and six down, with straight streets between them. A place to stop is a crossing, or the middle of a street, where the doors of the two blocks beside it face each other.
// In pixels of the city. The picture of a block is 1024 wide and its rim 1000; it is laid at nine tenths.
export const MARGIN = 460, STREET = 160, BLOCK = 900, PITCH = BLOCK + STREET, WIDTH = 2 * MARGIN + 4 * PITCH + STREET, TALL = 2 * MARGIN + 6 * PITCH + STREET, NAMES = ['woods', 'farms', 'towers', 'works', 'port', 'coast'];
const P = [], g = [], home = {}, wait = {}, E = new Map(), town = [], SX = c => MARGIN + STREET / 2 + c * PITCH, SY = SX;
/** a point of the picture of a block, in the city. c: column 0 to 3, r: row 0 to 5 */
export const at = (c, r, x, y) => [SX(c) + STREET / 2 + (x - 12) * .9, SY(r) + STREET / 2 + (y - 12) * .9];
/** the town of a block */
export const townOf = (c, r) => (r >> 1) * 2 + (c >> 1);
const cross = (c, r) => r * 5 + c, flat = (c, r) => 35 + r * 4 + c, tall = (c, r) => 63 + r * 5 + c, clip = (v, m) => Math.max(0, Math.min(m, v));
for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) { P.push([SX(c), SY(r)]); town.push(townOf(clip(c, 3), clip(r, 5))); }
// the middle of a street that goes across: who lives there has the door below it, who waits stands above it; at the rim of the city both are on the one side there is. And so for the streets that go down, right and left
for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { const n = P.length, up = r ? at(c, r - 1, 512, 896) : null, low = r < 6 ? at(c, r, 512, 128) : null; P.push([SX(c) + PITCH / 2, SY(r)]); home[n] = low || up; wait[n] = up || low; town.push(townOf(c, clip(r - 1, 5))); }
for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const n = P.length, left = c ? at(c - 1, r, 896, 512) : null, right = c < 4 ? at(c, r, 128, 512) : null; P.push([SX(c), SY(r) + PITCH / 2]); home[n] = right || left; wait[n] = left || right; town.push(townOf(clip(c - 1, 3), r)); }
P.forEach(() => g.push([]));
const edge = (a, b) => { const l = [], [x0, y0] = P[a], [x1, y1] = P[b]; for (let i = 0; i <= 10; i++) l.push([x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10]); E.set(a + '.' + b, l); E.set(b + '.' + a, l.slice().reverse()); g[a].push(b); g[b].push(a); };
for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { edge(cross(c, r), flat(c, r)); edge(flat(c, r), cross(c + 1, r)); }
for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { edge(cross(c, r), tall(c, r)); edge(tall(c, r), cross(c, r + 1)); }
/** the fourth block of every town carries a house that faces the street below it: two fuel stations, four shops. Their pictures: check/city_art.py */
export const places = ['chairs', 'gas', 'flowers', 'bread', 'gas', 'fruit'].map((kind, t) => { const c = t % 2 * 2 + 1, r = (t >> 1) * 2 + 1; return { kind, c, r, p: flat(c, r + 1), at: at(c, r, 512, 500), town: t }; });
export const gas = places.filter(q => q.kind === 'gas').map(q => q.p), shops = places.filter(q => q.kind !== 'gas').map(q => q.p), kindOf = p => places.find(q => q.p === p)?.kind;
/** every stretch of street between two crossings: crossing, middle, crossing */
export const stretches = [...Array.from({ length: 28 }, (_, i) => [cross(i % 4, i >> 2), 35 + i, cross(i % 4 + 1, i >> 2)]), ...Array.from({ length: 30 }, (_, i) => [cross(i % 5, i / 5 | 0), 63 + i, cross(i % 5, (i / 5 | 0) + 1)])];
export const lines = { x: [0, 1, 2, 3, 4].map(SX), y: [0, 1, 2, 3, 4, 5, 6].map(SY) };
export default { P, g, home, wait, E, town };
