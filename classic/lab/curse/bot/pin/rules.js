// The captive pin. Rules alone. The board: D is the length of every bore; pins: { teeth: [[o, f]], walls: [[p, f]], at: [depth, face] }. A tooth sits o above the foot of its pin on face f; a wall fills place p of the bore on face f. From D on is open air.
// ties: [i, d, f, j, k] a tongue shared by two pins: pin j cannot pass between k - 1 and k, either way, unless pin i rests at its anchor, depth d and face f.
// s = [depth, face, depth, face, …]. m = [pin, 0, depth] one pull or push however long, or [pin, 1, face] one turn however wide, either way round. Every place on the way has to be clear.
// Won when pin 0 stands at D, with all its teeth out. The other pins stop at D - 1.
export const fresh = st => st.pins.flatMap(p => p.at);
export const fits = (st, i, d, f) => st.pins[i].teeth.every(([o, g]) => d + o >= st.D || !st.pins[i].walls.some(([p, w]) => p === d + o && w === (f + g) % 4));
export const top = (st, i) => i ? st.D - 1 : st.D;
export const why = (st, s, [i, how, to]) => {
  const d = s[2 * i], f = s[2 * i + 1];
  if (to === (how ? f : d)) return 'same';
  if (how) return [1, 3].some(z => { for (let g = f; g !== to;) if (!fits(st, i, d, g = (g + z) % 4)) return false; return true; }) ? null : 'tooth';
  if (to < 0 || to > top(st, i)) return 'end';
  for (let c = d, z = Math.sign(to - d); c !== to;) {
    const k = Math.max(c, c += z);
    if (st.ties.some(([a, x, y, j, l]) => j === i && l === k && (s[2 * a] !== x || s[2 * a + 1] !== y))) return 'tongue';
    if (!fits(st, i, c, f)) return 'tooth';
  }
  return null;
};
export const apply = (st, s, [i, how, to]) => { const n = s.slice(); n[2 * i + how] = to; return n; };
export const moves = (st, s) => { const o = []; st.pins.forEach((_, i) => { for (const how of [0, 1]) for (let to = 0; to <= (how ? 3 : top(st, i)); to++) if (!why(st, s, [i, how, to])) o.push({ m: [i, how, to], s: apply(st, s, [i, how, to]) }); }); return o; };
export const won = (st, s) => s[0] === st.D;
export const key = s => s.join();
