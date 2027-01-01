// The comb of pairs. Rules alone. Teeth of a comb stand 0 to 3 high. A jaw moves all its teeth together, one step at a time; none may leave its bounds.
// The board: at: the teeth at first; jaws: a row of 1, 0 and -1 for the teeth of each jaw; want: the prints, each the height of every tooth, to be pressed in this order.
// Second showing: one jaw, the last, has a -1: when it is pushed up that tooth goes down. Third, by: [jaw, jaw]: a mate stands at one of the prints and only there can the comb be pressed; while he is at print n the jaw by[n] is out of reach.
// s = [heights…, prints done, where the mate is]. m = [jaw, 1 | -1], ['press', print] or ['by', print].
// Won when every print has been pressed.
const N = st => st.at.length;
export const fresh = st => [...st.at, 0, 0];
export const shift = (st, s, j, z) => s.slice(0, N(st)).map((h, i) => h + st.jaws[j][i] * z);
export const why = (st, s, [a, b]) => {
  const n = N(st); if (a === 'by') return !st.by || b === s[n + 1] ? 'same' : null; if (a === 'press') return b !== s[n] ? 'order' : st.by && s[n + 1] !== b ? 'away' : st.want[b].every((h, i) => h === s[i]) ? null : 'match';
  return st.by && st.by[s[n + 1]] === a ? 'held' : shift(st, s, a, b).some(h => h < 0 || h > 3) ? 'end' : null;
};
export const apply = (st, s, [a, b]) => { const n = N(st); if (a === 'by') return [...s.slice(0, n + 1), b]; if (a === 'press') return [...s.slice(0, n), s[n] + 1, s[n + 1]]; return [...shift(st, s, a, b), s[n], s[n + 1]]; };
export const moves = (st, s) => [...st.jaws.flatMap((_, j) => [[j, 1], [j, -1]]), ...st.want.map((_, k) => ['press', k]), ...(st.by ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
const gap = (a, b) => b.reduce((z, h, i) => z + Math.abs(h - a[i]), 0);
/** how far the teeth are from the print that is next, and what is between the prints after it */
export const near = (st, s) => { const k = s[N(st)]; if (k === st.want.length) return 0; let z = gap(s, st.want[k]) + 1; for (let i = k + 1; i < st.want.length; i++) z += gap(st.want[i - 1], st.want[i]) + 1; return z; };
export const won = (st, s) => s[N(st)] === st.want.length;
export const key = s => s.join();
export const plain = st => { const { by, ...o } = st; if (st.show > 2) return o; return { ...o, jaws: st.jaws.filter(j => !j.includes(-1)) }; };
