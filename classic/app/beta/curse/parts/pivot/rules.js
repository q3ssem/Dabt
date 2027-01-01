// The back of the body. Rules alone. A field of W by H places with posts and stones. A body is a stiff row of places that may bend once; some of its places have sockets. It hangs by one socket on one post and turns about it, a quarter at a time.
// The board: W, H; posts: [[x, y], …]; stones: [[x, y], …]; bodies: { cells: [[x, y], …] from its first place, sockets: [which cell, …], at: [x, y, quarter, socket] }; body 0 carries the face, on its last cell. goal: [x, y, quarter] where the first cell of body 0 is and how it is turned at the end.
// A turn sweeps all that the body passes over: no stone, no other body; over the edge of the field it may lean half a place. Another socket may take over when it lies on a post.
// Second showing, latch: [socket, quarter] of body 0: that socket is taken or let go only while the body is turned so. Third, loose: posts that hold only while the mate stands by them; he stands by loose[s.by].
// s = { b: [[x, y, quarter, socket], …], by }. m = [body, 0, 1 | -1] a turn, [body, 1, socket] another socket takes over, ['by', which] the mate goes to another loose post.
export const fresh = st => ({ b: st.bodies.map(b => b.at.slice()), by: 0 });
const Q = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]], turn = ([x, y], q) => { const [a, b, c, d] = Q[q & 3]; return [a * x + b * y, c * x + d * y]; };
/** where every cell of a body is */
export const cells = (st, s, i, at = s.b[i]) => st.bodies[i].cells.map(c => { const [x, y] = turn(c, at[2]); return [at[0] + x, at[1] + y]; });
export const pivot = (st, s, i) => cells(st, s, i)[st.bodies[i].sockets[s.b[i][3]]];
export const held = (st, s, x, y) => st.posts.some(p => p[0] === x && p[1] === y) || !!st.loose && st.loose[s.by][0] === x && st.loose[s.by][1] === y;
const STEP = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 24; return [Math.cos(a), Math.sin(a)]; });
/** what a turn meets on its way: the point, or nothing */
export const meets = (st, s, i, z) => {
  const [px, py] = pivot(st, s, i), C = cells(st, s, i), no = [...st.stones, ...st.bodies.flatMap((_, j) => j === i ? [] : cells(st, s, j))];
  for (const [c, n] of STEP) for (const [x, y] of C) { const u = x - px, v = y - py, X = px + u * c - v * n * z, Y = py + u * n * z + v * c; if (X < -.55 || Y < -.55 || X > st.W - .45 || Y > st.H - .45) return [X, Y]; for (const [a, b] of no) if ((X - a) * (X - a) + (Y - b) * (Y - b) < .64) return [(X + a) / 2, (Y + b) / 2]; }
  return null;
};
export const why = (st, s, [i, how, to]) => {
  if (i === 'by') return !st.loose || how === s.by ? 'same' : s.b.some((_, j) => { const [x, y] = pivot(st, s, j), l = st.loose[s.by]; return l[0] === x && l[1] === y; }) ? 'needed' : null;
  if (!how) return meets(st, s, i, to) ? 'hit' : null; const [, , q, k] = s.b[i]; if (to === k) return 'same'; const [x, y] = cells(st, s, i)[st.bodies[i].sockets[to]]; if (!held(st, s, x, y)) return 'post';
  return st.latch && !i && (to === st.latch[0] || k === st.latch[0]) && q !== st.latch[1] ? 'latch' : null;
};
export const apply = (st, s, [i, how, to]) => { const n = { b: s.b.map(b => b.slice()), by: s.by }; if (i === 'by') { n.by = how; return n; } if (how) { n.b[i][3] = to; return n; } const [px, py] = pivot(st, s, i), q = n.b[i][2] = s.b[i][2] + to + 4 & 3, [x, y] = turn(st.bodies[i].cells[st.bodies[i].sockets[s.b[i][3]]], q); n.b[i][0] = px - x; n.b[i][1] = py - y; return n; };
export const moves = (st, s) => [...st.bodies.flatMap((b, i) => [[i, 0, 1], [i, 0, -1], ...b.sockets.map((_, k) => [i, 1, k])]), ...(st.loose || []).map((_, k) => ['by', k])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** how far the face is from its opening, and how many quarters it still has to turn */
export const near = (st, s) => { const a = cells(st, s, 0).pop(), b = cells(st, s, 0, st.goal).pop(), q = Math.abs(s.b[0][2] - st.goal[2]); return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.min(q, 4 - q); };
export const won = (st, s) => st.goal.every((v, i) => s.b[0][i] === v);
export const key = s => s.b.join(';') + s.by;
export const plain = st => { const { loose, ...o } = st; if (st.show > 2) return o; const { latch, ...q } = o; return q; };
