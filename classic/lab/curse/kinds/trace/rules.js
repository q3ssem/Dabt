// The trace of what happened. The rules alone: no drawing, no sound, no words.
// Under a row of arms lie grooves, one below another, and in them prints of wood that slide. A print has teeth: u pushes up the arm above it, d hooks it down, a dot touches nothing.
// need: one letter for every column: u, d or o: how the arm there must stand (up, down, untouched) for the finder to pass; x: the arm that was torn away, where no tooth may be left; a dot: no arm.
// prints: { row, teeth, at }: at is the column of its first tooth. Two prints in one groove never lie on one another nor pass. An arm cannot be pushed up and hooked down at once: there the print is stopped, and it is stopped on its way too. Where there is no arm nothing is stopped.
// s = [the place of each print, how far the finder has come]. m = [print, place] one slide, however long, and the finder goes back to its beginning; m = ['f', column]: the finder goes as far as the arms let it. Won when it has passed them all
export const span = st => st.need.length;
const arm = c => c === 'u' || c === 'd' || c === 'o';
export const fresh = st => [...st.prints.map(p => p.at), 0];
/** how the teeth stand over a column: { u, d } the numbers of the prints that push it up and hook it down */
export const teeth = (st, s, c) => { const o = { u: [], d: [] }; st.prints.forEach((p, i) => { const t = p.teeth[c - s[i]]; if (t === 'u' || t === 'd') o[t].push(i); }); return o; };
export const stands = (st, s, c) => { const t = teeth(st, s, c); return t.u.length ? 'u' : t.d.length ? 'd' : 'o'; };
/** null when print i may lie at p, or { c, by }: the column where it is stopped, and the print that stops it (-1: the end of the groove) */
export const jam = (st, s, i, p) => {
  const P = st.prints[i], n = P.teeth.length; if (p < 0) return { c: 0, by: -1 }; if (p + n > span(st)) return { c: span(st) - 1, by: -1 };
  for (let j = 0; j < st.prints.length; j++) { if (j === i) continue; const Q = st.prints[j], q = s[j], a = Math.max(p, q), b = Math.min(p + n, q + Q.teeth.length); if (a >= b) continue; if (Q.row === P.row) return { c: a, by: j };
    for (let c = a; c < b; c++) { const t = P.teeth[c - p], v = Q.teeth[c - q]; if (arm(st.need[c]) && (t === 'u' && v === 'd' || t === 'd' && v === 'u')) return { c, by: j }; } }
  return null;
};
/** how far the finder comes with the arms as they stand */
export const reach = (st, s) => { let c = 0; while (c < span(st) && (st.need[c] === '.' || (st.need[c] === 'x' ? 'o' : st.need[c]) === stands(st, s, c))) c++; return c; };
export const stopped = (st, s, [i, to]) => { if (i === 'f') return null; for (let p = s[i], z = Math.sign(to - p); p !== to;) { const x = jam(st, s, i, p += z); if (x) return x; } return null; };
export const apply = (st, s, [i, to]) => { const n = s.slice(); if (i === 'f') n[n.length - 1] = to; else { n[i] = to; n[n.length - 1] = 0; } return n; };
export const moves = (st, s) => { const o = [], f = reach(st, s); st.prints.forEach((p, i) => { for (const z of [-1, 1]) for (let q = s[i] + z; !jam(st, s, i, q); q += z) o.push([i, q]); }); if (f && f !== s[s.length - 1]) o.push(['f', f]); return o.map(m => ({ m, s: apply(st, s, m) })); };
export const won = (st, s) => s[s.length - 1] === span(st);
export const key = s => s.join();
