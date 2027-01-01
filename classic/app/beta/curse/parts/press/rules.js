// The tongue under pressure. Rules alone. Plungers lie one under another, each pressed in 0 to 3 degrees; each degree of a plunger loads the tongues whose signs are cut there. Props stand on rests at the side, rest k between plunger k - 1 and plunger k.
// The board: load: for each plunger four lists, the tongues it loads at degree 0, 1, 2 and 3; bolts: [plunger, k, tongue] that plunger does not pass between degree k - 1 and k while that tongue is loaded; at: the degrees at first; props: the rest of each prop; free: the tongues that have to come free.
// A plunger moves one degree at a time, and only with a prop at its side. No prop is taken away from a pressed plunger that has no other.
// Second showing, clip: [plunger, rest] a clip: this plunger cannot be let out unless a prop stands on that rest. Third, side: [rest, rest] the mate stands by one of these and is as good as a prop there.
// s = [degrees…, props…, mate]. m = [0, plunger, 1 | -1], [1, prop, rest] or ['by', which]. Won when every tongue that has to is free of load.
const P = st => st.load.length;
export const fresh = st => [...st.at, ...st.props, 0];
export const loaded = (st, s, t) => st.load.some((l, p) => l[s[p]].includes(t));
export const stands = (st, s, r, but = -1, mate = true) => st.props.some((_, i) => i !== but && s[P(st) + i] === r) || mate && !!st.side && st.side[s[s.length - 1]] === r;
const held = (st, s, p, but, mate) => stands(st, s, p, but, mate) || stands(st, s, p + 1, but, mate);
export const why = (st, s, [a, b, to]) => {
  if (a === 'by') { if (!st.side || b === s[s.length - 1]) return 'same'; const n = s.slice(); n[n.length - 1] = b; return st.load.some((_, p) => s[p] && !held(st, n, p, -1)) ? 'last' : null; }
  if (a === 1) { const r = s[P(st) + b]; if (to === r) return 'same'; if (st.props.some((_, i) => s[P(st) + i] === to)) return 'busy'; const n = s.slice(); n[P(st) + b] = to; return st.load.some((_, p) => s[p] && !held(st, n, p, -1)) ? 'last' : null; }
  const d = s[b], e = d + to; if (e < 0 || e > 3) return 'end'; if (!held(st, s, b, -1)) return 'prop'; if (to < 0 && st.clip && st.clip[0] === b && !stands(st, s, st.clip[1])) return 'clip'; return st.bolts.some(([p, k, t]) => p === b && k === Math.max(d, e) && loaded(st, s, t)) ? 'bolt' : null;
};
export const apply = (st, s, [a, b, to]) => { const n = s.slice(); if (a === 'by') n[n.length - 1] = b; else if (a === 1) n[P(st) + b] = to; else n[b] += to; return n; };
export const moves = (st, s) => [...st.load.flatMap((_, p) => [[0, p, 1], [0, p, -1]]), ...st.props.flatMap((_, i) => Array.from({ length: P(st) + 1 }, (_, r) => [1, i, r])), ...(st.side ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** how many tongues are still loaded, each by every plunger that loads it */
export const near = (st, s) => st.free.reduce((z, t) => z + st.load.filter((l, p) => l[s[p]].includes(t)).length, 0);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join('');
export const plain = st => { const { side, ...o } = st; if (st.show > 2) return o; const { clip, ...q } = o; return q; };
