// The print of the lifting. Rules alone. A plate of four by four places, with layers of stuff one on another; at the foot of some lies the old drawing. A foil takes the top layer of its own stuff from every place under it, all at once, and keeps it until it is laid back where it was.
// The board: pile: 16 words, the layers of a place from the foot up, each 0, 1 or 2; old: 1 where the lowest layer is the old drawing; foils: { stuff, cells: [[x, y], …], marks: [[x, y], …] }; at: [mark or -1, places taken as bits] of each foil.
// A foil that would take a bit of the old drawing is turned back. Laid back, a foil needs every place as it left it.
// Second showing, mask: [[place, …], [place, …]] a plate that covers the one or the other set of places: no foil takes there or lays there. Third, eye: [place, place] the mate watches the old drawing at one of them, and no foil takes it there.
// s = [[mark, bits], …, mask, mate]. m = [foil, mark], ['mask'] or ['by', which]. Won when nothing lies on the plate but the old drawing.
export const fresh = st => [...st.at.map(a => a.slice()), 0, 0];
const F = st => st.foils.length;
/** how many layers were taken from a place */
export const gone = (st, s, c) => { let n = 0; for (let i = 0; i < F(st); i++) if (s[i][1] >> c & 1) n++; return n; };
export const top = (st, s, c) => { const h = st.pile[c].length - gone(st, s, c); return h ? { h, stuff: +st.pile[c][h - 1], old: h === 1 && !!st.old[c] } : { h: 0 }; };
export const covered = (st, s, c) => !!st.mask && st.mask[s[F(st)]].includes(c);
export const under = (st, i, k) => { const [x, y] = st.foils[i].marks[k]; return st.foils[i].cells.map(([a, b]) => (y + b) * 4 + x + a); };
/** what a foil would do at a mark: the places it takes, or the place where it is turned back, and why */
export const press = (st, s, i, k) => {
  const [at, bits] = s[i]; if (at >= 0) { if (at !== k) return { no: 'full' }; for (let c = 0; c < 16; c++) if (bits >> c & 1) { if (covered(st, s, c)) return { no: 'mask', c }; for (let j = 0; j < F(st); j++) if (j !== i && s[j][1] >> c & 1 && lower(st, s, j, c) < lower(st, s, i, c)) return { no: 'deep', c }; } return { bits: 0, at: -1 }; }
  let o = 0; for (const c of under(st, i, k)) { if (covered(st, s, c)) continue; const t = top(st, s, c); if (!t.h || t.stuff !== st.foils[i].stuff) continue; if (t.old) { if (st.eye && st.eye[s[F(st) + 1]] === c) continue; return { no: 'old', c }; } o |= 1 << c; } return o ? { bits: o, at: k } : { no: 'none' };
};
/** which layer of a place a foil holds: foils took them from the top down, so the one that took last holds the lowest. The third part of a load is its turn */
const lower = (st, s, i, c) => -s[i][2];
export const why = (st, s, [a, b]) => a === 'mask' ? st.mask ? null : 'same' : a === 'by' ? !st.eye || b === s[F(st) + 1] ? 'same' : null : press(st, s, a, b).no || null;
/** the turns are counted anew after every move, so that the same plate is always the same state */
const tidy = (st, n) => { const L = []; for (let i = 0; i < F(st); i++) if (n[i][0] >= 0) L.push(i); L.sort((a, b) => n[a][2] - n[b][2]); const d = L.map(() => 0); L.forEach((i, x) => { for (let y = 0; y < x; y++) if (n[i][1] & n[L[y]][1]) d[x] = Math.max(d[x], d[y] + 1); }); L.forEach((i, x) => { n[i] = [n[i][0], n[i][1], d[x]]; }); return n; };
export const apply = (st, s, [a, b]) => { const n = s.slice(); if (a === 'mask') n[F(st)] = 1 - s[F(st)]; else if (a === 'by') n[F(st) + 1] = b; else { const p = press(st, s, a, b); if (p.no) return n; n[a] = p.at < 0 ? [-1, 0, 0] : [b, p.bits, 99]; tidy(st, n); } return n; };
export const moves = (st, s) => [...st.foils.flatMap((f, i) => f.marks.map((_, k) => [i, k])), ...(st.mask ? [['mask']] : []), ...(st.eye ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** the layers that still have to go */
export const near = (st, s) => { let z = 0; for (let c = 0; c < 16; c++) z += st.pile[c].length - gone(st, s, c) - (st.old[c] && st.pile[c].length ? 1 : 0); return z; };
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.map(v => Array.isArray(v) ? v.join('.') : v).join();
export const plain = st => { const { eye, ...o } = st; if (st.show > 2) return o; const { mask, ...q } = o; return q; };
