// The room of the hinge. Rules alone. Hinged arms on a field of places, each with two rests a quarter apart. An arm passes over every place between them, and no tool, arm or hinge may be there.
// The board: W, H; arms: [x, y, long, from, to, at] the hinge, how many places the arm is long, its two rests (0 east, 1 south, 2 west, 3 north), and where it is at first, 0 or 1. pegs: [x, y, signs it accepts, safe]; tools: [sign, peg].
// Won when every arm lies at its second rest and every tool is on a safe peg.
// Second showing, flap: places that are shut while arm 0 lies at its second rest. Third, touch: one place in the sweep of each arm; a mate stands by one arm, and what is on the touch place of that arm does not stop it.
// s = [arms…, tools…, mate]. m = [0, tool, peg], [1, arm] or [2, arm].
const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], A = st => st.arms.length, same = (a, b) => a[0] === b[0] && a[1] === b[1];
export const fresh = st => [...st.arms.map(a => a[5]), ...st.tools.map(t => t[1]), 0];
/** the places an arm covers at a rest */
export const lies = (a, r) => { const [x, y] = D[a[3 + r]]; return Array.from({ length: a[2] }, (_, i) => [a[0] + x * (i + 1), a[1] + y * (i + 1)]); };
/** all the places it passes over, both rests with them */
export const sweep = a => { const [p, q] = [D[a[3]], D[a[4]]], o = []; for (let i = 0; i <= a[2]; i++) for (let j = 0; j <= a[2]; j++) if (i + j && i * i + j * j <= (a[2] + .3) ** 2) o.push([a[0] + p[0] * i + q[0] * j, a[1] + p[1] * i + q[1] * j]); return o; };
/** what lies on a place: 'arm', 'hinge', 'flap', or the number of a tool; but is the arm that is not counted */
export const on = (st, s, c, but = -1) => { for (let i = 0; i < A(st); i++) { if (i !== but && same(st.arms[i], c)) return 'hinge'; if (i !== but && lies(st.arms[i], s[i]).some(p => same(p, c))) return 'arm'; } if (st.flap && s[0] && st.flap.some(p => same(p, c))) return 'flap'; const t = st.tools.findIndex((_, t) => same(st.pegs[s[A(st) + t]], c)); return t < 0 ? null : t; };
/** the first thing an arm would meet: [place, what] */
export const meets = (st, s, i) => { const to = lies(st.arms[i], 1 - s[i]); for (const c of sweep(st.arms[i])) { const w = on(st, s, c, i); if (w === null || w === 'flap' && !i) continue; if (st.touch && s[s.length - 1] === i && same(st.touch[i], c) && typeof w === 'number' && !to.some(p => same(p, c))) continue; return [c, w]; } if (!i && st.flap && !s[0]) for (const c of st.flap) if (on(st, s, c, -1) !== null) return [c, 'flap']; return null; };
export const why = (st, s, [a, b, to]) => {
  if (a === 2) return !st.touch || b === s[s.length - 1] ? 'same' : null; if (a === 1) { const w = meets(st, s, b); return !w ? null : typeof w[1] === 'number' ? 'tool' : w[1] === 'flap' ? 'flap' : 'arm'; }
  const at = s[A(st) + b]; if (to === at) return 'same'; if (!st.pegs[to][2].includes(st.tools[b][0])) return 'sign'; const w = on(st, s, st.pegs[to]); return w === null ? null : typeof w === 'number' ? 'busy' : w === 'flap' ? 'shut' : 'under';
};
export const apply = (st, s, [a, b, to]) => { const n = s.slice(); if (a === 2) n[n.length - 1] = b; else if (a === 1) n[b] = 1 - n[b]; else n[A(st) + b] = to; return n; };
export const moves = (st, s) => [...st.tools.flatMap((_, t) => st.pegs.map((_, p) => [0, t, p])), ...st.arms.map((_, i) => [1, i]), ...(st.touch ? st.arms.map((_, i) => [2, i]) : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const near = (st, s) => st.arms.filter((_, i) => !s[i]).length + st.tools.filter((_, t) => !st.pegs[s[A(st) + t]][3]).length;
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { touch, ...o } = st; if (st.show > 2) return o; const { flap, ...q } = o; return q; };
