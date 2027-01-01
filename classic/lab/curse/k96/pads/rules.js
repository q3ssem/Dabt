// The cushions of the gasket. Rules alone. Six cushions stand in a ring, each pressed 0 to 3 degrees, and every press between them gives to some what it takes from others.
// The board: pads: how far each is pressed at first; range: [least, most] where each has to end; presses: [[pad, change], …] what one step forward does, and a step back undoes; clamp: [pads where the clamp can stand]; the clamp stands at the first of them, and has to end at the last: a cushion under it does not move, and a press that would move it is held.
// No cushion goes under 0 or over 3: such a press is held too.
// Second showing, bar: [pad, least, presses as bits] a bar across the ring: these presses work only while that cushion is pressed at least so far. Third, eye: [pad, pad] the mate lays his hand on one of these two: whatever a press does, that one stays as it is.
// s = [pads…, clamp, mate]. m = [press, 1 | -1], ['clamp', place] or ['by', which]. Won when every cushion is within its range and the clamp is at its last place.
const P = st => st.pads.length;
export const fresh = st => [...st.pads, 0, 0];
/** what a step of a press does now: [[pad, change], …] */
export const does = (st, s, [a, z]) => st.presses[a].filter(([p]) => !(st.eye && st.eye[s[P(st) + 1]] === p)).map(([p, d]) => [p, d * z]);
export const why = (st, s, m) => {
  const [a, b] = m, n = P(st); if (a === 'clamp') return b === s[n] ? 'same' : null; if (a === 'by') return !st.eye || b === s[n + 1] ? 'same' : null; if (st.bar && st.bar[2] >> a & 1 && s[st.bar[0]] < st.bar[1]) return 'bar'; const L = does(st, s, m); if (!L.length) return 'eye';
  if (L.some(([p]) => p === st.clamp[s[n]])) return 'clamp'; if (L.some(([p, d]) => s[p] + d > 3)) return 'full'; return L.some(([p, d]) => s[p] + d < 0) ? 'slack' : null;
};
/** the cushion that holds a press back, or -1 */
export const stops = (st, s, m) => { const w = why(st, s, m), L = does(st, s, m); return w === 'clamp' ? st.clamp[s[P(st)]] : w === 'bar' ? st.bar[0] : w === 'full' || w === 'slack' ? L.find(([p, d]) => s[p] + d > 3 || s[p] + d < 0)[0] : -1; };
export const apply = (st, s, m) => { const n = s.slice(), k = P(st); if (m[0] === 'clamp') n[k] = m[1]; else if (m[0] === 'by') n[k + 1] = m[1]; else for (const [p, d] of does(st, s, m)) n[p] += d; return n; };
export const moves = (st, s) => [...st.presses.flatMap((_, i) => [[i, 1], [i, -1]]), ...st.clamp.map((_, k) => ['clamp', k]), ...(st.eye ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** how far the cushions are out of their ranges, and whether the clamp is at its place */
export const near = (st, s) => st.range.reduce((z, [a, b], i) => z + Math.max(0, a - s[i], s[i] - b), 0) + (s[P(st)] === st.clamp.length - 1 ? 0 : 1);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join('');
export const plain = st => { const { eye, ...o } = st; if (st.show > 2) return o; const { bar, ...q } = o; return q; };
