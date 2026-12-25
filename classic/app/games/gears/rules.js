// The vault of gears. The crank must turn every lock the way its arrow points.
// The rules alone: no drawing, no sound, no words. s = the size of the gear on each peg (−1 empty).
// belt: pairs of pegs joined by a leather belt [peg, peg]. With a gear on both they turn together and the same way, whatever their sizes.
// fixed: the crank, then the locks. bolt: gears nailed to the door [x, y, size]. want: the way each lock must turn.
export const R = [26, 38, 50], T = [13, 19, 25], RF = 32, TF = 16, TOL = .8, BW = 390, BH = 510;
export const fresh = st => st.pegs.map(() => -1);
export const all = (st, s) => [...st.fixed.map(([x, y], i) => ({ x, y, r: RF, t: TF, fix: i })), ...st.bolt.map(([x, y, k]) => ({ x, y, r: R[k], t: T[k], k, bolt: true })), ...st.pegs.flatMap(([x, y], i) => s[i] < 0 ? [] : [{ x, y, r: R[s[i]], t: T[s[i]], k: s[i], peg: i }])];
export const mesh = (a, b) => Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r) < TOL;
export const belted = (st, a, b) => !!st.belt && a.peg !== undefined && b.peg !== undefined && st.belt.some(([i, j]) => i === a.peg && j === b.peg || i === b.peg && j === a.peg);
/** between two gears: −1 teeth, which turn the way about; 1 a belt, which keeps it; 0 nothing */
export const link = (st, a, b) => mesh(a, b) ? -1 : belted(st, a, b) ? 1 : 0;
/** has the peg room for this size without riding on another gear */
export const fits = (st, s, i, k) => { const [x, y] = st.pegs[i]; return s[i] < 0 && !all(st, s).some(g => Math.hypot(g.x - x, g.y - y) < g.r + R[k] - TOL); };
/** the way each gear turns: 1 with the clock, −1 against it, 0 still. jam: a gear is pushed both ways */
export function run(st, s) { const g = all(st, s); let jam = false, clash = null; for (const a of g) { a.dir = 0; a.from = null; } g[0].dir = 1; const q = [g[0]]; for (const a of q) for (const b of g) { const l = b === a ? 0 : link(st, a, b); if (!l) continue; if (!b.dir) { b.dir = l * a.dir; b.from = a; b.strap = l > 0; q.push(b); } else if (b.dir !== l * a.dir) { jam = true; clash ||= [a, b]; } } return { g, jam, clash, driven: q }; }
export const won = (st, s) => { const { g, jam } = run(st, s); return !jam && st.want.every((d, i) => g[i + 1].dir === d); };
export const left = (st, s) => st.stock.map((n, k) => n - s.filter(v => v === k).length);
/** m = [peg, size]; size −1 puts the gear back on the shelf */
export const apply = (st, s, [i, k]) => { const z = s.slice(); if (k >= 0 && (!fits(st, s, i, k) || left(st, s)[k] < 1)) return null; z[i] = k; return z; };
/** the hint: a gear out of place is lifted, or else the first missing one, counted from the crank */
export function hint(st, s) { const want = fresh(st); for (const [i, k] of st.sol) want[i] = k; const w = s.findIndex((k, i) => k >= 0 && k !== want[i]); return w >= 0 ? [w, s[w], true] : st.sol.find(([i]) => s[i] < 0); }
