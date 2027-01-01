// The pocket of waiting. Rules alone. Two rows of pieces meet at one way out. Only the first piece of a row can be taken: into a pocket that takes its sign, or out, when it is the one that is asked for next.
// The board: rows: [[piece, …], [piece, …]], the first piece first; signs: the sign of each piece; pockets: [[sign, …], …] what each of them takes, one piece at a time; out: the pieces that have to go out, in their order.
// A pocket gives its piece back to the head of the row it came from, never to the middle. Nothing slides or pushes.
// Second showing, turn: the pocket that gives its piece to the head of the other row. Third, slim: [pocket, pocket] two pockets behind a small opening: a piece goes in or comes out of one only while the mate stands by it.
// s = { rows, in: [[piece, row] or null, …], out: how many went out, by }. m = [row, pocket] into a pocket, [row, 'out'], ['back', pocket] or ['by', which]. Won when all that were asked for are out and no pocket holds anything.
export const fresh = st => ({ rows: st.rows.map(r => r.slice()), in: st.pockets.map(() => null), out: 0, by: 0 });
const shut = (st, s, p) => !!st.slim && st.slim.includes(p) && st.slim[s.by] !== p;
/** the row a pocket gives back to */
export const home = (st, s, p) => s.in[p] ? st.turn === p ? 1 - s.in[p][1] : s.in[p][1] : -1;
export const why = (st, s, [a, b]) => {
  if (a === 'by') return !st.slim || b === s.by ? 'same' : null; if (a === 'back') return !s.in[b] ? 'same' : shut(st, s, b) ? 'slim' : null; const x = s.rows[a][0]; if (x === undefined) return 'none'; if (b === 'out') return st.out[s.out] === x ? null : st.out.includes(x) ? 'turn' : 'stay';
  return s.in[b] ? 'full' : !st.pockets[b].includes(st.signs[x]) ? 'sign' : shut(st, s, b) ? 'slim' : null;
};
export const apply = (st, s, [a, b]) => { const n = { rows: s.rows.map(r => r.slice()), in: s.in.slice(), out: s.out, by: s.by }; if (a === 'by') n.by = b; else if (a === 'back') { n.rows[home(st, s, b)].unshift(s.in[b][0]); n.in[b] = null; } else { const x = n.rows[a].shift(); if (b === 'out') n.out++; else n.in[b] = [x, a]; } return n; };
export const moves = (st, s) => [...[0, 1].flatMap(r => [...st.pockets.map((_, p) => [r, p]), [r, 'out']]), ...st.pockets.map((_, p) => ['back', p]), ...(st.slim ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** the pieces that still have to go out, and those that wait in a pocket */
export const near = (st, s) => st.out.length - s.out + s.in.filter(Boolean).length;
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.rows.map(r => r.join('')).join('/') + '/' + s.in.map(p => p ? p.join('') : '-').join('.') + '/' + s.out + s.by;
export const plain = st => { const { slim, ...o } = st; if (st.show > 2) return o; const { turn, ...q } = o; return q; };
