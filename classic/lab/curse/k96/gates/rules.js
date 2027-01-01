// The gates of the flood. Rules alone. Gates hang on posts, each with one leaf that points to one of four sides, 0 up, 1 right, 2 down, 3 left. Posts stand a leaf apart, three across and three down.
// The board: gates: [post, side at first, line, reach, side wanted]: the hinge is free while the water stands at its line or above it, and the arm can be reached while the water is not above its reach; stones: [post, side] places between two posts where stone stands; w: the water, 0 to 3.
// A leaf is turned a quarter at a time, never onto a stone nor into a place where another leaf lies. Won when every gate points to its side and the water is under every line, so that all are shut fast.
// Second showing, pin: [gate, gate] one bolt for two gates: it holds the one or the other, however high the water is. Third, slim: [gate, gate] two arms behind a narrow slit: one is turned only while the mate stands by it.
// s = [water, side of each…, bolt, mate]. m = ['w', 1 | -1], [gate, 1 | -1] with the clock or against it, ['pin'] or ['by', which].
const G = st => st.gates.length;
export const fresh = st => [st.w, ...st.gates.map(g => g[1]), 0, 0];
/** one name for the place between two posts, or outside: from the one or from the other it is the same */
export const place = (p, d) => { const x = p % 3, y = p / 3 | 0; return d === 0 ? `v${x}.${y}` : d === 2 ? `v${x}.${y + 1}` : d === 3 ? `h${x}.${y}` : `h${x + 1}.${y}`; };
export const free = (st, s, i) => s[0] >= st.gates[i][2];
const turned = (d, z) => (d + z + 4) % 4;
/** what lies where the leaf would go: 'stone', the number of a gate, or nothing */
export const met = (st, s, i, z) => { const e = place(st.gates[i][0], turned(s[1 + i], z)); if (st.stones.some(([p, d]) => place(p, d) === e)) return 'stone'; const j = st.gates.findIndex((g, j) => j !== i && place(g[0], s[1 + j]) === e); return j < 0 ? null : j; };
export const why = (st, s, [a, b]) => {
  const n = s.length; if (a === 'w') return s[0] + b < 0 || s[0] + b > 3 ? 'edge' : null; if (a === 'pin') return st.pin ? null : 'same'; if (a === 'by') return !st.slim || b === s[n - 1] ? 'same' : null;
  if (!free(st, s, a)) return 'shut'; if (s[0] > st.gates[a][3]) return 'deep'; if (st.pin && st.pin[s[n - 2]] === a) return 'pin'; if (st.slim && st.slim.includes(a) && st.slim[s[n - 1]] !== a) return 'slim'; const m = met(st, s, a, b); return m === null ? null : m === 'stone' ? 'stone' : 'leaf';
};
export const apply = (st, s, [a, b]) => { const n = s.slice(), e = s.length; if (a === 'w') n[0] += b; else if (a === 'pin') n[e - 2] = 1 - s[e - 2]; else if (a === 'by') n[e - 1] = b; else n[1 + a] = turned(s[1 + a], b); return n; };
export const moves = (st, s) => [['w', 1], ['w', -1], ...st.gates.flatMap((_, i) => [[i, 1], [i, -1]]), ...(st.pin ? [['pin']] : []), ...(st.slim ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** the quarters that are still to be turned, and the gates whose hinge is free */
export const near = (st, s) => st.gates.reduce((z, g, i) => { const d = (g[4] - s[1 + i] + 4) % 4; return z + Math.min(d, 4 - d) + (free(st, s, i) ? 1 : 0); }, 0);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join('');
export const plain = st => { const { slim, ...o } = st; if (st.show > 2) return o; const { pin, ...q } = o; return q; };
