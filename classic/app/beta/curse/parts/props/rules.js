// The props in turn. Rules alone. A frame of beams seen from the front, each lying on its two ends; every beam has a few berths where it can lie, and poles can stand under an end in place of what lies there.
// The board: beams: [length, [[level, column], …], berth at first]: a beam lies at a level, 0 on the ground, from a column on; hooks: [level, column] brackets in the wall that bear an end; poles: [length, the end where it stands at first, or -1]; rack: how many poles may lie aside at once; way: [from, to, high] the passage that has to be empty, between two columns and up to a level.
// An end is numbered 2 × beam + 0 or 1. It is borne by the ground, by a hook, by a beam one level lower that passes under it and is itself safe, or by a pole. A pole stands on the highest beam below the end, which has to be safe, or on the ground, and has to be as long as that is deep.
// A beam is safe when both its ends are borne. Nothing is moved when it would leave anything without its last support; two beams never cross, and no beam goes through a pole, nor away from under one. Won when neither a beam nor a pole is in the passage.
// Second showing, fork: a pole with two heads, as long as it has to be; it stands only under two ends that lie side by side on one level, those of two beams. Third, hands: [beam, beam] a mate bears both ends of one of these two with his hands, never of both.
// s = [berth of each beam…, end of each pole or -1…, fork: the left one of its two ends or -1, mate or -1]. m = [0, beam, berth], [1, pole, end or -1], [2, end or -1] or ['by', which or -1].
const N = st => st.beams.length;
export const fresh = st => [...st.beams.map(b => b[2]), ...st.poles.map(p => p[1]), -1, -1];
/** where a beam lies: [level, from, to] */
export const lies = (st, s, i) => { const b = st.beams[i], [l, x] = b[1][s[i]]; return [l, x, x + b[0]]; };
export const end = (st, s, e) => { const [l, a, b] = lies(st, s, e >> 1); return [l, e & 1 ? b : a]; };
/** where a pole under an end lands: [the beam, or -1 for the ground, how deep that is] */
export const lands = (st, s, e) => { const [l, x] = end(st, s, e); let j = -1, top = -1; for (let i = 0; i < N(st); i++) { const [u, a, b] = lies(st, s, i); if (u < l && u > top && a <= x && x <= b) { j = i; top = u; } } return [j, l - top]; };
/** the right end of the fork, beside its left one, or -1 */
export const beside = (st, s, e) => { if (e < 0) return -1; const [l, x] = end(st, s, e); for (let q = 0; q < 2 * N(st); q++) if (q >> 1 !== e >> 1) { const [u, y] = end(st, s, q); if (u === l && y === x + 1) return q; } return -1; };
/** which beams are safe, as bits */
export const safe = (st, s) => {
  const n = N(st), P = st.poles.length, f = st.fork ? s[n + P] : -1, g = beside(st, s, f), h = st.hands && s[n + P + 1] >= 0 ? st.hands[s[n + P + 1]] : -1; let o = 0;
  const held = (e, i) => {
    const b = st.beams[i], [l, a] = b[1][s[i]], x = e & 1 ? a + b[0] : a; if (!l || h === i) return true; for (const q of st.hooks) if (q[0] === l && q[1] === x) return true; let top = -1, k = -1;
    for (let j = 0; j < n; j++) { const c = st.beams[j], [u, v] = c[1][s[j]]; if (u < l && u > top && v <= x && x <= v + c[0]) { top = u; k = j; } } const firm = k < 0 || !!(o >> k & 1); if (top === l - 1 && k >= 0) return firm; if (!firm) return false; if (g >= 0 && (e === f || e === g)) return true; for (let p = 0; p < P; p++) if (s[n + p] === e && l - top <= st.poles[p][0]) return true; return false;
  };
  for (let l = 0; l < 5; l++) for (let i = 0; i < n; i++) if (st.beams[i][1][s[i]][0] === l && held(2 * i, i) && held(2 * i + 1, i)) o |= 1 << i; return o;
};
export const apply = (st, s, [a, b, c]) => { const n = s.slice(); if (a === 0) n[b] = c; else if (a === 1) n[N(st) + b] = c; else if (a === 2) n[s.length - 2] = b; else n[s.length - 1] = b; return n; };
/** how many poles lie aside */
export const aside = (st, s) => s.slice(N(st), N(st) + st.poles.length + (st.fork ? 1 : 0)).filter(e => e < 0).length;
/** the beam that would lose its last support, or -1 */
export const falls = (st, s, m) => { const n = apply(st, s, m), o = safe(st, n); return st.beams.findIndex((_, j) => !(o >> j & 1)); };
const posts = (st, s) => [...s.slice(N(st), N(st) + st.poles.length), ...(st.fork && s[s.length - 2] >= 0 ? [s[s.length - 2], beside(st, s, s[s.length - 2])] : [])].filter(e => e >= 0);
export const why = (st, s, m) => {
  const [a, b, c] = m, n = N(st), e = s.length; if (a === 0) {
    if (s[b] === c) return 'same'; if (posts(st, s).some(q => q >> 1 === b)) return 'under'; if (posts(st, s).some(q => lands(st, s, q)[0] === b)) return 'stood'; const t = apply(st, s, m), [l, x, y] = lies(st, t, b); if (st.beams.some((_, i) => { if (i === b) return false; const [u, v, w] = lies(st, s, i); return u === l && v <= y && x <= w; })) return 'busy';
    if (posts(st, s).some(q => { const [u, v] = end(st, s, q); return u > l && x <= v && v <= y && lands(st, s, q)[1] > u - l; })) return 'pole'; const f = falls(st, s, m); return f < 0 ? null : f === b ? 'bare' : 'last';
  }
  if (a === 1) { if (s[n + b] === c) return 'same'; if (c < 0 && aside(st, s) >= st.rack) return 'rack'; if (c >= 0) { if (!end(st, s, c)[0]) return 'ground'; if (posts(st, apply(st, s, [1, b, -1])).includes(c)) return 'taken'; if (lands(st, s, c)[1] > st.poles[b][0]) return 'short'; } } else if (a === 2) { if (!st.fork || s[e - 2] === b) return 'same'; if (b < 0 && aside(st, s) >= st.rack) return 'rack'; if (b >= 0) { const q = beside(st, s, b); if (!end(st, s, b)[0]) return 'ground'; if (q < 0) return 'pair'; if (s.slice(n, n + st.poles.length).some(v => v === b || v === q)) return 'taken'; } } else if (!st.hands || s[e - 1] === b) return 'same';
  return falls(st, s, m) >= 0 ? 'last' : null;
};
/** all that why lets through. A pole that may leave its place may go to any other, so that is asked once for each */
export const moves = (st, s) => {
  const o = [], n = N(st), P = st.poles.length, e = s.length, f = st.fork ? s[e - 2] : -1, g = beside(st, s, f), E = [], room = aside(st, s) < st.rack, go = m => o.push({ m, s: apply(st, s, m) }); for (let q = 0; q < 2 * n; q++) E.push(end(st, s, q)[0] ? lands(st, s, q)[1] : 0);
  st.beams.forEach((b, i) => { for (let k = 0; k < b[1].length; k++) if (!why(st, s, [0, i, k])) go([0, i, k]); });
  for (let p = 0; p < P; p++) { const at = s[n + p]; if (at >= 0) { if (falls(st, s, [1, p, -1]) >= 0) continue; if (room) go([1, p, -1]); } for (let q = 0; q < 2 * n; q++) { if (q === at || !E[q] || E[q] > st.poles[p][0] || q === f || q === g) continue; let free = true; for (let r = 0; r < P; r++) if (r !== p && s[n + r] === q) free = false; if (free) go([1, p, q]); } }
  if (st.fork && (f < 0 || falls(st, s, [2, -1]) < 0)) { if (f >= 0 && room) go([2, -1]); for (let q = 0; q < 2 * n; q++) { if (q === f || !E[q]) continue; const r = beside(st, s, q); if (r < 0) continue; let free = true; for (let p = 0; p < P; p++) if (s[n + p] === q || s[n + p] === r) free = false; if (free) go([2, q]); } }
  if (st.hands) for (const k of [-1, 0, 1]) if (!why(st, s, ['by', k])) go(['by', k]); return o;
};
/** the beams and the poles that are in the passage */
export const inWay = (st, s) => { const [a, b, h] = st.way, o = []; st.beams.forEach((_, i) => { const [l, x, y] = lies(st, s, i); if (l <= h && x < b && y > a) o.push(i); }); for (const q of posts(st, s)) { const [l, x] = end(st, s, q), d = lands(st, s, q)[1]; if (x > a && x < b && l - d < h) o.push('pole'); } return o; };
/** how much of the passage is taken: a beam by the columns it covers, a pole as one */
export const near = (st, s) => inWay(st, s).reduce((z, i) => { if (i === 'pole') return z + 1; const [, x, y] = lies(st, s, i); return z + Math.min(y, st.way[1]) - Math.max(x, st.way[0]); }, 0);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { hands, ...o } = st; if (st.show > 2) return o; const { fork, ...q } = o; return q; };
