// The locks of direction. Rules alone. Two mates walk in one yard, a cell at a time, and some of the passages between two cells are doors that let through one way only.
// The board: W, H and walls: cells where nobody walks; doors: [cell, cell, way, still]: between two neighbours, way 0 lets from the first to the second, 1 from the second to the first; whoever goes through turns it about behind him; still 1: it never turns; at, home: where the two stand at first and at last; last: [door, way] the doors whose way at last is asked for.
// Second showing, link: [door, door] they turn together: when the one turns, the other turns too. Third, hold: [door, door] the mate holds one of these two, and while he does it does not turn.
// s = [cell, cell, doors turned as bits, mate]. m = [who, cell] or ['by', which]. Won when both are home and the doors stand as they have to.
export const fresh = st => [...st.at, 0, 0];
export const way = (st, s, d) => st.doors[d][2] ^ (s[2] >> d & 1);
export const door = (st, a, b) => st.doors.findIndex(([x, y]) => x === a && y === b || x === b && y === a);
const held = (st, s, d) => !!st.hold && st.hold[s[3]] === d;
/** the doors that turn when somebody goes through this one, as bits */
export const turns = (st, s, d) => { let o = 0; for (const e of st.link && st.link.includes(d) && !st.doors[d][3] && !held(st, s, d) ? st.link : [d]) if (!st.doors[e][3] && !held(st, s, e)) o |= 1 << e; return o; };
export const why = (st, s, [a, b]) => {
  const W = st.W; if (a === 'by') return !st.hold || b === s[3] ? 'same' : null; const c = s[a], d = Math.abs(c % W - b % W) + Math.abs((c / W | 0) - (b / W | 0)); if (!d) return 'same'; if (d > 1) return 'far'; if (st.walls.includes(b)) return 'wall'; if (s[1 - a] === b) return 'busy';
  const k = door(st, c, b); return k >= 0 && st.doors[k][way(st, s, k)] !== c ? st.doors[k][3] ? 'still' : 'door' : null;
};
export const apply = (st, s, [a, b]) => { const n = s.slice(); if (a === 'by') n[3] = b; else { const k = door(st, s[a], b); n[a] = b; if (k >= 0) n[2] ^= turns(st, s, k); } return n; };
export const moves = (st, s) => { const o = st.hold ? [['by', 0], ['by', 1]] : []; for (const i of [0, 1]) { const x = s[i] % st.W, y = s[i] / st.W | 0; if (x) o.push([i, s[i] - 1]); if (x < st.W - 1) o.push([i, s[i] + 1]); if (y) o.push([i, s[i] - st.W]); if (y < st.H - 1) o.push([i, s[i] + st.W]); } return o.filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) })); };
/** how far both are from their places, and the doors that stand the other way */
export const near = (st, s) => st.home.reduce((z, h, i) => z + Math.abs(h % st.W - s[i] % st.W) + Math.abs((h / st.W | 0) - (s[i] / st.W | 0)), 0) + st.last.filter(([d, w]) => way(st, s, d) !== w).length;
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { hold, ...o } = st; if (st.show > 2) return o; const { link, ...q } = o; return q; };
