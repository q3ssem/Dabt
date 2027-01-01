// The course of the shift. Rules alone. Carts on short rails, one under another, each moved a step at a time; rods between two carts, and a few places where a rod can wait.
// The board: size: how many places a rail has; carts: [rail, place at first, lock]; rods: [cart, cart, least, most]: while the rod is on, the second cart stands that many places after the first, never fewer and never more; off: the rods that wait at first; rests: how many may wait at once.
// Two carts of one rail never pass. A rod is put on only where it fits, and taken off only when a place to wait is free. Won when every cart is in its lock and every rod is on.
// Second showing, gate: [cart, place, other, from, to] a stop on the rail of the first cart, between that place and the next: it is passed, either way, only while the other cart stands from .. to. Third, hand: [rod, rod] the mate holds one of them, and that one waits in his hand, not in a place; he changes only when the place is enough without him.
// s = [places…, rods on (1) or off (0)…, mate]. m = [0, cart, 1 | -1], [1, rod] or ['by', which].
const C = st => st.carts.length, N = st => st.rods.length;
export const fresh = st => [...st.carts.map(c => c[1]), ...st.rods.map((_, i) => st.off.includes(i) ? 0 : 1), 0];
export const on = (st, s, r) => !!s[C(st) + r];
export const gap = (st, s, r) => s[st.rods[r][1]] - s[st.rods[r][0]];
export const fits = (st, s, r) => { const g = gap(st, s, r); return g >= st.rods[r][2] && g <= st.rods[r][3]; };
/** is the stop down, so that its cart may pass */
export const open = (st, s) => !st.gate || s[st.gate[2]] >= st.gate[3] && s[st.gate[2]] <= st.gate[4];
/** the rods that lie in the waiting places */
export const waiting = (st, s, by = s[s.length - 1]) => st.rods.map((_, r) => r).filter(r => !on(st, s, r) && !(st.hand && st.hand[by] === r));
/** the rod that keeps a cart from a step, or -1 */
export const holds = (st, s, c, z) => { const n = s.slice(); n[c] += z; return st.rods.findIndex((d, r) => on(st, s, r) && (d[0] === c || d[1] === c) && !fits(st, n, r)); };
export const why = (st, s, [a, b, z]) => {
  if (a === 'by') return !st.hand || b === s[s.length - 1] ? 'same' : waiting(st, s, b).length > st.rests ? 'rest' : null; if (a === 1) { if (!on(st, s, b)) return fits(st, s, b) ? null : 'fit'; const n = s.slice(); n[C(st) + b] = 0; return waiting(st, n).length > st.rests ? 'rest' : null; }
  const p = s[b] + z; if (p < 0 || p >= st.size) return 'end'; if (st.carts.some((c, i) => i !== b && c[0] === st.carts[b][0] && s[i] === p)) return 'cart'; if (st.gate && st.gate[0] === b && Math.min(p, s[b]) === st.gate[1] && !open(st, s)) return 'gate'; return holds(st, s, b, z) >= 0 ? 'rod' : null;
};
export const apply = (st, s, [a, b, z]) => { const n = s.slice(); if (a === 'by') n[n.length - 1] = b; else if (a === 1) n[C(st) + b] ^= 1; else n[b] += z; return n; };
export const moves = (st, s) => [...st.carts.flatMap((_, c) => [[0, c, 1], [0, c, -1]]), ...st.rods.map((_, r) => [1, r]), ...(st.hand ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** how far the carts are from their locks, and the rods that are off */
export const near = (st, s) => st.carts.reduce((z, c, i) => z + Math.abs(c[2] - s[i]), 0) + st.rods.filter((_, r) => !on(st, s, r)).length;
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { hand, ...o } = st; if (st.show > 2) return o; const { gate, ...q } = o; return q; };
