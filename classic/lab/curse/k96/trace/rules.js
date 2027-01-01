// The trace of what happened. The rules alone: no drawing, no sound, no words.
// Under a row of arms lie grooves, one below another, and in them prints of wood that slide. A print has teeth: u pushes up the arm above it, d hooks it down, a dot touches nothing.
// need: one letter for every column: u, d or o: how the arm there must stand (up, down, untouched) for the finder to pass; x: the arm that was torn away, where no tooth may be left; a dot: no arm.
// prints: { row, teeth, at }: at is the column of its first tooth. Two prints in one groove never lie on one another nor pass. An arm cannot be pushed up and hooked down at once: there the print is stopped, and it is stopped on its way too. Where there is no arm nothing is stopped.
// s = [the place of each print, how far the finder has come]. m = [print, place] one slide, however long, and the finder goes back to its beginning; m = ['f', column]: the finder goes as far as the arms let it. Won when it has passed them all
// Second showing, back: the letters of a second layer of arms. A screen shows the one layer or the other, and only the arms that are shown touch the teeth. m = ['v'] slides the screen, and the finder goes back to its beginning; it is refused where an arm of the other layer would be pushed and hooked at once.
//   The finder has to pass the first layer and then, on the same setting of the prints, the second. A print that moves undoes both. s has two more: the layer that is shown, and whether the first was passed
// Third, clip: [print, print] two prints that are held by a clip; the one the mate stands at is open. m = ['by', which] touches no print and undoes nothing. s has the place of the mate at its end
export const span = st => st.need.length;
const arm = c => c === 'u' || c === 'd' || c === 'o', N = st => st.prints.length;
export const fresh = st => [...st.prints.map(p => p.at), 0, ...(st.back ? [0, 0] : []), ...(st.clip ? [0] : [])];
/** the letters of the layer that is shown, or of the one that is asked for */
export const shown = (st, s) => st.back && s[N(st) + 1] ? st.back : st.need;
/** how the teeth stand over a column: { u, d } the numbers of the prints that push it up and hook it down */
export const teeth = (st, s, c) => { const o = { u: [], d: [] }; st.prints.forEach((p, i) => { const t = p.teeth[c - s[i]]; if (t === 'u' || t === 'd') o[t].push(i); }); return o; };
export const stands = (st, s, c) => { const t = teeth(st, s, c); return t.u.length ? 'u' : t.d.length ? 'd' : 'o'; };
/** null when print i may lie at p, or { c, by }: the column where it is stopped, and the print that stops it (-1: the end of the groove) */
export const jam = (st, s, i, p) => {
  const P = st.prints[i], n = P.teeth.length, L = shown(st, s); if (p < 0) return { c: 0, by: -1 }; if (p + n > span(st)) return { c: span(st) - 1, by: -1 };
  for (let j = 0; j < st.prints.length; j++) { if (j === i) continue; const Q = st.prints[j], q = s[j], a = Math.max(p, q), b = Math.min(p + n, q + Q.teeth.length); if (a >= b) continue; if (Q.row === P.row) return { c: a, by: j };
    for (let c = a; c < b; c++) { const t = P.teeth[c - p], v = Q.teeth[c - q]; if (arm(L[c]) && (t === 'u' && v === 'd' || t === 'd' && v === 'u')) return { c, by: j }; } }
  return null;
};
const fits = (n, t) => n === '.' || (n === 'x' ? 'o' : n) === t;
/** how far the finder comes with the arms as they stand */
export const reach = (st, s) => { let c = 0; const L = shown(st, s); while (c < span(st) && fits(L[c], stands(st, s, c))) c++; return c; };
/** the column where the other layer would be pushed and hooked at once, or -1 */
export const torn = (st, s) => { const L = s[N(st) + 1] ? st.need : st.back; for (let c = 0; c < span(st); c++) if (arm(L[c])) { const t = teeth(st, s, c); if (t.u.length && t.d.length) return c; } return -1; };
export const held = (st, s, i) => !!st.clip && st.clip.includes(i) && st.clip[s[s.length - 1]] !== i;
export const stopped = (st, s, [i, to]) => { if (i === 'f' || i === 'v' || i === 'by') return null; for (let p = s[i], z = Math.sign(to - p); p !== to;) { const x = jam(st, s, i, p += z); if (x) return x; } return null; };
export const why = (st, s, [i, to]) => { if (i === 'v') return !st.back ? 'same' : torn(st, s) >= 0 ? 'screen' : null; if (i === 'by') return !st.clip || to === s[s.length - 1] ? 'same' : null; if (i === 'f') { const f = reach(st, s); return f && f !== s[N(st)] && to === f ? null : 'stuck'; } if (to === s[i]) return 'same'; if (held(st, s, i)) return 'clip'; const x = stopped(st, s, [i, to]); return !x ? null : x.by < 0 ? 'end' : st.prints[x.by].row === st.prints[i].row ? 'row' : 'both'; };
export const apply = (st, s, [i, to]) => {
  const n = s.slice(), k = N(st); if (i === 'v') { n[k + 1] = 1 - n[k + 1]; n[k] = 0; } else if (i === 'by') n[n.length - 1] = to; else if (i === 'f') { n[k] = to; if (st.back && !n[k + 1] && to === span(st)) n[k + 2] = 1; } else { n[i] = to; n[k] = 0; if (st.back) n[k + 2] = 0; } return n;
};
export const moves = (st, s) => { const o = [], k = N(st), f = reach(st, s); st.prints.forEach((p, i) => { if (held(st, s, i)) return; for (const z of [-1, 1]) for (let q = s[i] + z; !jam(st, s, i, q); q += z) o.push([i, q]); }); if (f && f !== s[k]) o.push(['f', f]); if (st.back && torn(st, s) < 0) o.push(['v']); if (st.clip) o.push(['by', 1 - s[s.length - 1]]); return o.map(m => ({ m, s: apply(st, s, m) })); };
export const won = (st, s) => s[N(st)] === span(st) && (!st.back || !!s[N(st) + 1] && !!s[N(st) + 2]);
/** the arms of every layer that do not stand as they must, and the passes that are still to be made */
export const near = (st, s) => won(st, s) ? 0 : 1 + (st.back && !s[N(st) + 2] ? 1 : 0) + [st.need, ...(st.back ? [st.back] : [])].reduce((z, L) => z + [...L].filter((n, c) => !fits(n, stands(st, s, c))).length, 0);
export const key = s => s.join();
export const plain = st => { const { clip, ...o } = st; if (st.show > 2) return o; const { back, ...q } = o; return q; };
