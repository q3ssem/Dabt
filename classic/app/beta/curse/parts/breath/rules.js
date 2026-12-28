// The breath of the window. Rules alone. The board: caps: what each pocket can hold; air: what it holds at first; need: the exact charge of each latch, in the order they set; at: where the shutter starts.
// ports: where the shutter can stand: ['in', [pocket]] or ['out', [pocket], latch]. s = [port, latches set, air of each pocket]. m = 'p' a pulse of the handle, or the number of the port to turn the shutter to, one move however far.
// A pulse on an 'in' port puts one measure in each of its pockets that has room. A pulse on an 'out' port empties all its pockets together: if that latch is the next one and the sum is exactly its charge, it sets and stays; anything else goes down the drain.
// Won when every latch is set. What is left in the pockets does not matter.
export const fresh = st => [st.at, 0, ...st.air];
export const why = (st, s, m) => {
  if (m !== 'p') return m === s[0] ? 'same' : null;
  const [how, P] = st.ports[s[0]];
  return how === 'in' ? P.some(j => s[2 + j] < st.caps[j]) ? null : 'full' : P.some(j => s[2 + j]) ? null : 'empty';
};
export const apply = (st, s, m) => {
  const n = s.slice();
  if (m !== 'p') { n[0] = m; return n; }
  const [how, P, k] = st.ports[s[0]];
  if (how === 'in') { for (const j of P) if (n[2 + j] < st.caps[j]) n[2 + j]++; return n; }
  let sum = 0; for (const j of P) { sum += n[2 + j]; n[2 + j] = 0; }
  if (k === s[1] && sum === st.need[k]) n[1]++;
  return n;
};
export const moves = (st, s) => ['p', ...st.ports.keys()].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => s[1] === st.need.length;
export const key = s => s.join();
