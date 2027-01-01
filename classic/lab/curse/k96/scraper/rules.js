// The edge of the scraper. Rules alone. A crust of salt on a stone, four places across and four down, 0 to 3 thick. A mould is put on one of its marks and takes one layer from every place under it; bare stone under it turns it away.
// One mould is of clay: it gives back one layer to every place under it, so that no crust is ever lost for good; a place that is already 3 thick turns it away.
// The board: crust: 16 thicknesses; trace: the places that have to be bare; moulds: { cells: [[x, y], …], marks: [[x, y], …], clay: 1 }.
// Second showing, guard: a plate fixed over one bare place: moulds work on both its sides and do not touch it. Third, rule: [[place, place], …] a mate holds a ruler over one of these pairs, which no mould touches then.
// s = [crust…, mate]. m = [mould, mark] or ['by', pair]. Won when all the trace is bare.
export const fresh = st => [...st.crust, 0];
export const safe = (st, s, c) => st.guard === c || !!st.rule && st.rule[s[16]].includes(c);
/** the places a mould works on, those under a plate left out */
export const under = (st, s, i, k) => { const [x, y] = st.moulds[i].marks[k]; return st.moulds[i].cells.map(([a, b]) => (y + b) * 4 + x + a).filter(c => !safe(st, s, c)); };
export const meets = (st, s, i, k) => under(st, s, i, k).find(c => s[c] === (st.moulds[i].clay ? 3 : 0));
export const why = (st, s, [i, k]) => i === 'by' ? !st.rule || k === s[16] ? 'same' : null : !under(st, s, i, k).length ? 'same' : meets(st, s, i, k) === undefined ? null : st.moulds[i].clay ? 'full' : 'bare';
export const apply = (st, s, [i, k]) => { const n = s.slice(); if (i === 'by') n[16] = k; else for (const c of under(st, s, i, k)) n[c] += st.moulds[i].clay ? 1 : -1; return n; };
export const moves = (st, s) => [...st.moulds.flatMap((m, i) => m.marks.map((_, k) => [i, k])), ...(st.rule || []).map((_, k) => ['by', k])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** the layers that still cover the trace */
export const near = (st, s) => st.trace.reduce((z, c) => z + s[c], 0);
export const won = (st, s) => st.trace.every(c => !s[c]);
export const key = s => s.join('');
export const plain = st => { const { rule, ...o } = st; if (st.show > 2) return o; const { guard, ...q } = o; return q; };
