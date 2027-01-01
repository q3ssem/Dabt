// The chain of the call. Rules alone. Two mates walk in one yard, one cell at a time; one of them carries the sign of the call.
// The board: W, H and walls: cells where nobody walks and through which nobody sees; at: where the two stand; has: who carries the sign at first; posts: the cells of the call; home: the safe cell of each at last.
// A call, m = ['call']: the carrier stands in one line with a post, along a row or a column with no wall and nobody between, and the other one stands at that post and answers: the post is lit and the sign is his from then on. m = ['hand']: the sign goes to the other one when he stands beside.
// Second showing, twin: a post with two places: it has to be called twice, and not twice running by the same carrier. Third, narrow: [cell, …] narrow cells that only the small mate, the second one, can enter.
// s = [cell, cell, who carries, the count of each post…, who called the twin last + 1]. m = [who, cell]. Won when every post is lit and both are home.
export const fresh = st => [...st.at, st.has, ...st.posts.map(() => 0), 0];
export const goal = (st, k) => st.twin === k ? 2 : 1;
/** may one see the other: null, or the cell that is in the way; -1 when they are not in one line */
export const sight = (st, a, b) => { const ax = a % st.W, ay = a / st.W | 0, bx = b % st.W, by = b / st.W | 0; if (a === b || ax !== bx && ay !== by) return -1; const z = ax === bx ? Math.sign(by - ay) * st.W : Math.sign(bx - ax); for (let c = a + z; c !== b; c += z) if (st.walls.includes(c)) return c; return null; };
/** the post where the one who answers stands, or -1 */
export const post = (st, s) => st.posts.indexOf(s[1 - s[2]]);
export const why = (st, s, [a, b]) => {
  const W = st.W; if (a === 'hand') { const d = Math.abs(s[0] % W - s[1] % W) + Math.abs((s[0] / W | 0) - (s[1] / W | 0)); return d === 1 ? null : 'apart'; }
  if (a === 'call') { const k = post(st, s); if (k < 0) return 'nopost'; if (s[3 + k] >= goal(st, k)) return 'lit'; const v = sight(st, s[s[2]], s[1 - s[2]]); if (v !== null) return v < 0 ? 'line' : 'wall'; return st.twin === k && s[s.length - 1] === s[2] + 1 ? 'again' : null; }
  const d = Math.abs(s[a] % W - b % W) + Math.abs((s[a] / W | 0) - (b / W | 0)); if (!d) return 'same'; if (d > 1) return 'far'; return st.walls.includes(b) ? 'wall' : s[1 - a] === b ? 'busy' : st.narrow && a === 0 && st.narrow.includes(b) ? 'narrow' : null;
};
export const apply = (st, s, [a, b]) => { const n = s.slice(); if (a === 'hand') n[2] = 1 - s[2]; else if (a === 'call') { const k = post(st, s); n[3 + k]++; if (st.twin === k) n[n.length - 1] = n[3 + k] > 1 ? 0 : s[2] + 1; n[2] = 1 - s[2]; } else n[a] = b; return n; };
export const moves = (st, s) => { const o = [['call'], ['hand']]; for (const i of [0, 1]) { const x = s[i] % st.W, y = s[i] / st.W | 0; if (x) o.push([i, s[i] - 1]); if (x < st.W - 1) o.push([i, s[i] + 1]); if (y) o.push([i, s[i] - st.W]); if (y < st.H - 1) o.push([i, s[i] + st.W]); } return o.filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) })); };
const far = (st, a, b) => Math.abs(a % st.W - b % st.W) + Math.abs((a / st.W | 0) - (b / st.W | 0));
/** the calls still to be made, and how far the nearest mate is from a post that waits for one; at the end, how far both are from home */
export const near = (st, s) => { const L = st.posts.filter((_, k) => s[3 + k] < goal(st, k)), n = st.posts.reduce((z, _, k) => z + goal(st, k) - s[3 + k], 0), h = far(st, s[0], st.home[0]) + far(st, s[1], st.home[1]); return L.length ? 20 * n + Math.min(...L.flatMap(c => [far(st, s[0], c), far(st, s[1], c)])) : h; };
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { narrow, ...o } = st; if (st.show > 2) return o; const { twin, ...q } = o; return q; };
