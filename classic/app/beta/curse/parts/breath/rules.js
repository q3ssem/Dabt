// The breath of the window. Rules alone. The board: caps: what each pocket can hold; air: what it holds at first; need: the exact charge of each latch, in the order they set; at: where the shutter starts.
// ports: where the shutter can stand: ['in', [pocket]] or ['out', [pocket], latch]. s = [port, latches set, air of each pocket]. m = 'p' a pulse of the handle, or the number of the port to turn the shutter to, one move however far.
// A pulse on an 'in' port puts one measure in each of its pockets that has room. A pulse on an 'out' port empties all its pockets together: if that latch is the next one and the sum is exactly its charge, it sets and stays; anything else goes down the drain.
// Second showing, flap: [a, b, port] one shutter for two: a pulse that charges pocket a shuts the mouth of pocket b, and no road out of b works until the handle has stood at that port. Third, mate: a mate pinches one pocket, which then neither fills nor empties; m = ['by', pocket or -1]; reach: the pockets he can come to.
// s has the flap, 0 or 1, and the pinched pocket after the pockets, when the board has them.
// Won when every latch is set. What is left in the pockets does not matter.
export const fresh = st => [st.at, 0, ...st.air, ...(st.flap ? [0] : []), ...(st.mate ? [-1] : [])];
export const shut = (st, s) => !!st.flap && !!s[2 + st.caps.length];
export const held = (st, s) => st.mate ? s[s.length - 1] : -1;
export const why = (st, s, m) => {
  if (Array.isArray(m)) return !st.mate || m[1] === held(st, s) ? 'same' : m[1] >= 0 && st.reach && !st.reach.includes(m[1]) ? 'reach' : null;
  if (m !== 'p') return m === s[0] ? 'same' : null;
  const [how, Q] = st.ports[s[0]], P = Q.filter(j => j !== held(st, s)); if (how === 'out' && shut(st, s) && P.includes(st.flap[1]) && s[2 + st.flap[1]]) return 'flap'; if (!P.length) return 'pinch';
  return how === 'in' ? P.some(j => s[2 + j] < st.caps[j]) ? null : 'full' : P.some(j => s[2 + j]) ? null : 'empty';
};
export const apply = (st, s, m) => {
  const n = s.slice();
  if (Array.isArray(m)) { n[n.length - 1] = m[1]; return n; } const F = 2 + st.caps.length;
  if (m !== 'p') { n[0] = m; if (st.flap && m === st.flap[2]) n[F] = 0; return n; }
  const [how, Q, k] = st.ports[s[0]], P = Q.filter(j => j !== held(st, s)); if (st.flap && how === 'in' && P.includes(st.flap[0]) && s[2 + st.flap[0]] < st.caps[st.flap[0]]) n[F] = 1;
  if (how === 'in') { for (const j of P) if (n[2 + j] < st.caps[j]) n[2 + j]++; return n; }
  let sum = 0; for (const j of P) { sum += n[2 + j]; n[2 + j] = 0; }
  if (k === s[1] && sum === st.need[k]) n[1]++;
  return n;
};
export const moves = (st, s) => ['p', ...st.ports.keys(), ...(st.mate ? [-1, ...st.caps.keys()].map(j => ['by', j]) : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => s[1] === st.need.length;
export const key = s => s.join();
/** the latches still to come, and how far the air on the road of the next one is from its charge */
export const near = (st, s) => { const k = s[1]; if (k === st.need.length) return 0; const o = st.ports.find(([h, , l]) => h === 'out' && l === k); return 9 * (st.need.length - k) + Math.min(8, Math.abs(st.need[k] - (o ? o[1].reduce((z, j) => z + s[2 + j], 0) : 0))); };
export const plain = st => { const { mate, ...o } = st; if (st.show > 2) return o; const { flap, ...q } = o; return q; };
