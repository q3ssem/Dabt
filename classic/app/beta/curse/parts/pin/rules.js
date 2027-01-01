// The captive pin. Rules alone. The board: D is the length of every bore; pins: { teeth: [[o, f]], walls: [[p, f]], at: [depth, face] }. A tooth sits o above the foot of its pin on face f; a wall fills place p of the bore on face f. From D on is open air.
// ties: [i, d, f, j, k] a tongue shared by two pins: pin j cannot pass between k - 1 and k, either way, unless pin i rests at its anchor, depth d and face f.
// Second showing, loop: [i, d, j] a turning tongue: pin j cannot turn unless pin i is back at depth d. Third, watch: [tie, tie] a mate stands by one of these two tongues and keeps it lifted; s then ends with 0 or 1, and m = ['by', which].
// s = [depth, face, depth, face, …]. m = [pin, 0, depth] one pull or push however long, or [pin, 1, face] one turn however wide, either way round. Every place on the way has to be clear.
// Won when pin 0 stands at D, with all its teeth out. The other pins stop at D - 1.
export const fresh = st => [...st.pins.flatMap(p => p.at), ...(st.watch ? [0] : [])];
/** the tongue the mate keeps lifted, or -1 */
export const kept = (st, s) => st.watch ? st.watch[s[s.length - 1]] : -1;
export const fits = (st, i, d, f) => st.pins[i].teeth.every(([o, g]) => d + o >= st.D || !st.pins[i].walls.some(([p, w]) => p === d + o && w === (f + g) % 4));
export const top = (st, i) => i ? st.D - 1 : st.D;
export const why = (st, s, [i, how, to]) => {
  if (i === 'by') return !st.watch || how === s[s.length - 1] ? 'same' : null;
  const d = s[2 * i], f = s[2 * i + 1];
  if (to === (how ? f : d)) return 'same';
  if (how && st.loop && st.loop[2] === i && s[2 * st.loop[0]] !== st.loop[1]) return 'loop';
  if (how) return [1, 3].some(z => { for (let g = f; g !== to;) if (!fits(st, i, d, g = (g + z) % 4)) return false; return true; }) ? null : 'tooth';
  if (to < 0 || to > top(st, i)) return 'end';
  for (let c = d, z = Math.sign(to - d); c !== to;) {
    const k = Math.max(c, c += z);
    if (st.ties.some(([a, x, y, j, l], t) => t !== kept(st, s) && j === i && l === k && (s[2 * a] !== x || s[2 * a + 1] !== y))) return 'tongue';
    if (!fits(st, i, c, f)) return 'tooth';
  }
  return null;
};
export const apply = (st, s, [i, how, to]) => { const n = s.slice(); if (i === 'by') n[n.length - 1] = how; else n[2 * i + how] = to; return n; };
export const moves = (st, s) => { const o = []; st.pins.forEach((_, i) => { for (const how of [0, 1]) for (let to = 0; to <= (how ? 3 : top(st, i)); to++) if (!why(st, s, [i, how, to])) o.push({ m: [i, how, to], s: apply(st, s, [i, how, to]) }); }); if (st.watch) for (const k of [0, 1]) if (!why(st, s, ['by', k])) o.push({ m: ['by', k], s: apply(st, s, ['by', k]) }); return o; };
export const won = (st, s) => s[0] === st.D;
export const key = s => s.join();
/** how far the wanted pin is from the mouth */
export const near = (st, s) => st.D - s[0];
export const plain = st => { const { watch, ...o } = st; if (st.show > 2) return o; const { loop, ...q } = o; return q; };
