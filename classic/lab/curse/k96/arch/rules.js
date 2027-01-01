// The section of the arch. Rules alone. Stations one after another, each a section of stone with a hollow, five places wide and four high. Two boats, tied one behind the other, pass from station to station; a boat never turns and never shrinks.
// The board: gates: 20 marks a station by rows, '.' hollow, '#' stone; moor: 1 for a station where a boat may be shifted; boats: [[x, y], …] the places of each section; at: [station, x, y] of each; rope: how many stations may lie between the two.
// A push takes a boat to the next or the last station as it is, and its whole section has to fit there. A shift moves it in a straight line inside a station with a mooring. One boat at a station.
// Second showing, slab: [station, row, [places], [places]]: a slab in that station with two rests, each shutting some places of the row. Third, look: two stations without a mooring; while the mate stands at one of them a boat may be shifted there.
// s = [station, x, y, station, x, y, slab, mate]. m = [boat, station, x, y], ['slab'] or ['by', which]. Won when boat 0 is at the last station and boat 1 at the one before it.
export const fresh = st => [...st.at.flat(), 0, 0];
export const open = (st, s, k, x, y) => x >= 0 && y >= 0 && x < 5 && y < 4 && st.gates[k][y * 5 + x] === '.' && !(st.slab && st.slab[0] === k && st.slab[1] === y && st.slab[2 + s[6]].includes(x));
/** the first place of a boat that does not fit, or nothing */
export const rub = (st, s, i, k, x, y) => st.boats[i].map(([a, b]) => [x + a, y + b]).find(([a, b]) => !open(st, s, k, a, b)) || null;
export const moored = (st, s, k) => !!st.moor[k] || !!st.look && st.look[s[7]] === k;
export const why = (st, s, [i, k, x, y]) => {
  if (i === 'by') return !st.look || k === s[7] ? 'same' : null; if (i === 'slab') { if (!st.slab) return 'same'; const n = s.slice(); n[6] = 1 - s[6]; return [0, 1].some(b => s[3 * b] === st.slab[0] && rub(st, n, b, ...s.slice(3 * b, 3 * b + 3))) ? 'slab' : null; }
  const [a, u, v] = s.slice(3 * i, 3 * i + 3), o = s[3 - 3 * i]; if (k === a) { if (x === u && y === v) return 'same'; if (!moored(st, s, a)) return 'moor'; if (x !== u && y !== v) return 'line'; const p = Math.sign(x - u), q = Math.sign(y - v); for (let n = 1; n <= Math.abs(x - u) + Math.abs(y - v); n++) if (rub(st, s, i, k, u + p * n, v + q * n)) return 'rub'; return null; }
  if (Math.abs(k - a) !== 1) return 'far'; if (x !== u || y !== v) return 'same'; if (k === o) return 'busy'; if (Math.abs(k - o) > st.rope) return 'rope'; return rub(st, s, i, k, x, y) ? 'rub' : null;
};
export const apply = (st, s, [i, ...to]) => { const n = s.slice(); if (i === 'by') n[7] = to[0]; else if (i === 'slab') n[6] = 1 - s[6]; else to.forEach((v, j) => { n[3 * i + j] = v; }); return n; };
export const moves = (st, s) => { const o = []; for (const i of [0, 1]) { const [k, x, y] = s.slice(3 * i, 3 * i + 3); if (k) o.push([i, k - 1, x, y]); if (k < st.gates.length - 1) o.push([i, k + 1, x, y]); for (let u = 0; u < 5; u++) if (u !== x) o.push([i, k, u, y]); for (let v = 0; v < 4; v++) if (v !== y) o.push([i, k, x, v]); } if (st.slab) o.push(['slab']); if (st.look) o.push(['by', 0], ['by', 1]); return o.filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) })); };
export const near = (st, s) => Math.abs(st.gates.length - 1 - s[0]) + Math.abs(st.gates.length - 2 - s[3]);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join('');
export const plain = st => { const { look, ...o } = st; if (st.show > 2) return o; const { slab, ...q } = o; return q; };
