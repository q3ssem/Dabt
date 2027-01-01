// The strokes of the cam. Rules alone. Each rail has a cam at its left end or its right end, and one carrier serves them all: only the cam in the carrier can be drawn to the other end.
// The board: lips: how many; rails: [[what, lip], …] from left to right. what 1: a nub that raises its lip on the way right and lowers it on the way left; what -1: the other way round; what 0: a tongue, the cam passes only while that lip is up.
// at: the end of each cam, 0 left, 1 right; up: the lips that are up at first; hold: the cam in the carrier; rest: [rail, end] where the carrier has to stand at last.
// Second showing, back: [rail, end] an anchor of return: this rail lets the carrier in and out at that end alone. Third, eye: a mate stands by one lip, and while there that lip stays as it is.
// s = { at, up, hold, eye }. m = [0, rail] a stroke, [1, rail] the carrier goes to another cam, which must be at the same end, [2, lip] the mate goes to another lip.
export const fresh = st => ({ at: st.at.slice(), up: st.up.slice(), hold: st.hold, eye: st.eye ?? -1 });
/** the lips after a stroke, or the tongue that stops it */
export const run = (st, s, i) => { const up = s.up.slice(), right = !s.at[i], L = right ? st.rails[i] : st.rails[i].slice().reverse(); for (const [w, l] of L) { if (!w) { if (!up[l]) return { stop: l }; } else if (l !== s.eye) up[l] = (w > 0) === right ? 1 : 0; } return { up }; };
export const why = (st, s, [a, b]) => {
  if (a === 2) return st.eye === undefined || b === s.eye ? 'same' : null; if (a === 0) return b !== s.hold ? 'free' : run(st, s, b).up ? null : 'shut'; if (b === s.hold) return 'same';
  if (s.at[b] !== s.at[s.hold]) return 'side'; return st.back && (b === st.back[0] || s.hold === st.back[0]) && s.at[b] !== st.back[1] ? 'back' : null;
};
export const apply = (st, s, [a, b]) => { const n = { at: s.at.slice(), up: s.up.slice(), hold: s.hold, eye: s.eye }; if (a === 2) n.eye = b; else if (a === 1) n.hold = b; else { n.at[b] = 1 - s.at[b]; n.up = run(st, s, b).up || n.up; } return n; };
export const moves = (st, s) => [...st.rails.flatMap((_, i) => [[0, i], [1, i]]), ...(st.eye === undefined ? [] : st.up.map((_, l) => [2, l]))].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const near = (st, s) => s.up.filter(v => !v).length + (s.hold === st.rest[0] && s.at[s.hold] === st.rest[1] ? 0 : 1);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.at.join('') + s.up.join('') + s.hold + '.' + s.eye;
export const plain = st => { const { eye, ...o } = st; if (st.show > 2) return o; const { back, ...q } = o; return q; };
