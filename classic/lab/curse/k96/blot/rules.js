// The face of the blotter. Rules alone. Stamps with one soft face each, plates that carry a drop or are dry, and a stand where a face dries.
// The board: plates: what lies on each at first, 0 nothing, 1 or 2 a stuff; takes: for each plate the stuffs it can carry, as bits; want: what has to lie on each at last; faces: [stuffs as bits, plates as bits]: what the face can soak up, and the plates it fits.
// A dry face takes the drop of a plate it fits; a full face prints on a dry plate that can carry the stuff, and stays damp with it: a damp face takes the same stuff again, and any other only after it was dried. A plate that holds something takes nothing more, and two stuffs never mix.
// Second showing, mid: one plate that carries every stuff, but is damp after it: it takes another one only after it was dried. Third, slim: [plate, plate] two plates under glass; only the one the mate lifts the glass from can be touched.
// s = [plates…, faces…, damp of the middle plate, mate]. A face: 0 dry, 1 or 2 full of it, 3 or 4 damp with it. m = [face, plate], [face, 'dry'], ['dry'] the middle plate, or ['by', which]. Won when every plate is as it has to be.
const P = st => st.plates.length;
export const fresh = st => [...st.plates, ...st.faces.map(() => 0), 0, 0];
const glass = (st, s, p) => !!st.slim && st.slim.includes(p) && st.slim[s[s.length - 1]] !== p, carries = (st, p, x) => p === st.mid || !!(st.takes[p] >> x - 1 & 1);
export const why = (st, s, [a, b]) => {
  const n = P(st); if (a === 'by') return !st.slim || b === s[s.length - 1] ? 'same' : null; if (a === 'dry') return st.mid === undefined || !s[s.length - 2] ? 'same' : s[st.mid] ? 'wet' : null; const f = s[n + a]; if (b === 'dry') return !f ? 'same' : f < 3 ? 'loaded' : null;
  if (!(st.faces[a][1] >> b & 1)) return 'size'; if (glass(st, s, b)) return 'glass'; const on = s[b]; if (f === 1 || f === 2) return on ? 'mix' : !carries(st, b, f) ? 'guard' : b === st.mid && s[s.length - 2] && s[s.length - 2] !== f ? 'damp' : null;
  return !on ? 'none' : !(st.faces[a][0] >> on - 1 & 1) ? 'soak' : f && f - 2 !== on ? 'dry' : null;
};
export const apply = (st, s, [a, b]) => { const v = s.slice(), n = P(st), e = s.length; if (a === 'by') v[e - 1] = b; else if (a === 'dry') v[e - 2] = 0; else if (b === 'dry') v[n + a] = 0; else { const f = s[n + a]; if (f === 1 || f === 2) { v[b] = f; v[n + a] = f + 2; if (b === st.mid) v[e - 2] = f; } else { v[n + a] = s[b]; v[b] = 0; } } return v; };
export const moves = (st, s) => [...st.faces.flatMap((_, f) => [...st.plates.map((_, p) => [f, p]), [f, 'dry']]), ...(st.mid === undefined ? [] : [['dry']]), ...(st.slim ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** the plates that are not yet as they have to be */
export const near = (st, s) => st.want.filter((w, p) => w !== s[p]).length;
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join('');
export const plain = st => { const { slim, ...o } = st; if (st.show > 2) return o; const { mid, ...q } = o; return q; };
