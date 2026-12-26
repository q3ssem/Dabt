// Tongue and wedge. Rules alone. The board: lids: { in, steps: [[tongue]] } in is the lid it lies under or -1, steps are the tongues that must be pressed for each rise; tongues: [lid, shape]; wedges: [shape, place]; need: the lids to open.
// A place is -1 for the tray, t for the notch of tongue t, or -2 - l for loose under lid l. s = [height of each lid, place of each wedge]. m = [wedge, place] carries a wedge to a notch or to the tray; m = ['p', t] pulls tongue t.
// One pull lifts the lid as far as it will go: at each rise its other tongues must be wedged. At its last height a lid rests for good. Short of it, it stays only while wedged: let go of an unwedged lid, or take any wedge out of it, and it drops shut, and so does every unrested lid under it.
// Whatever lies under a lid is out of reach while the lid is shut. A wedge taken from a lid is taken first and set down after, so a lid that drops may shut its new notch away.
export const fresh = st => [...st.lids.map(() => 0), ...st.wedges.map(w => w[1])];
export const reach = (st, s, l) => { for (let o = st.lids[l].in; o >= 0; o = st.lids[o].in) if (!s[o]) return false; return true; };
const inside = (st, l, o) => { for (l = st.lids[l].in; l >= 0; l = st.lids[l].in) if (l === o) return true; return false; };
const rests = (st, s, l) => s[l] === st.lids[l].steps.length;
const wedged = (st, s, t) => s.indexOf(t, st.lids.length) >= 0;
const take = (st, s, w) => {
  const n = s.slice(), N = st.lids.length, t = s[N + w]; n[N + w] = -1;
  if (t >= 0) { const l = st.tongues[t][0]; if (s[l] && !rests(st, s, l)) st.lids.forEach((_, i) => { if (i === l || inside(st, i, l) && !rests(st, s, i)) n[i] = 0; }); }
  return n;
};
const lift = (st, s, t) => { const l = st.tongues[t][0], S = st.lids[l].steps; let h = s[l]; while (h < S.length && S[h].includes(t) && S[h].every(u => u === t || wedged(st, s, u))) h++; return h; };
export const why = (st, s, [a, b]) => {
  const N = st.lids.length;
  if (a === 'p') {
    const l = st.tongues[b][0], h = lift(st, s, b);
    return !reach(st, s, l) ? 'shut' : rests(st, s, l) ? 'rests' : h === s[l] ? 'tongue' : h < st.lids[l].steps.length && !st.tongues.some(([o], t) => o === l && wedged(st, s, t)) ? 'slips' : null;
  }
  const p = s[N + a];
  if (p === b) return 'same';
  if (p < -1 && !(s[-2 - p] && reach(st, s, -2 - p)) || p >= 0 && !reach(st, s, st.tongues[p][0])) return 'shut';
  if (b === -1) return null;
  if (st.tongues[b][1] !== st.wedges[a][0]) return 'shape';
  if (wedged(st, s, b)) return 'full';
  const n = take(st, s, a), l = st.tongues[b][0];
  return rests(st, n, l) ? 'rests' : reach(st, n, l) ? null : 'shut';
};
export const apply = (st, s, [a, b]) => { if (a === 'p') { const n = s.slice(); n[st.tongues[b][0]] = lift(st, s, b); return n; } const n = take(st, s, a); n[st.lids.length + a] = b; return n; };
export const moves = (st, s) => [...st.tongues.map((_, t) => ['p', t]), ...st.wedges.flatMap((_, w) => [-1, ...st.tongues.keys()].map(p => [w, p]))].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => st.need.every(l => rests(st, s, l));
export const key = s => s.join();
