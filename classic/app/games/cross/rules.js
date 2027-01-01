// Streets of two lanes that meet at a crossing. On the lane that comes in cars stand in a row; each has one street to leave by, and once it goes it drives out to the end and is gone.
// Cars whose ways do not touch pass at one signal, one from each street. A car that cannot join the signal opens the next one. The streets must be empty before the signals run out.
// st: { map: 1 one crossing N W E S | 2 two crossings N W E over S W E, in: for each street the streets its cars leave by, the first is at the crossing, max: signals, par, sol }
// s: { p: how many left each street, g: the ways of this signal [street, exit], n: signals so far }. m: a street
const CROSS = { 1: ['N', 'W', 'E', 'S'], 2: ['N', 'W', 'E', 'S', 'W', 'E'] }, low = i => i > 2;
// a crossing is four squares; people keep to the right
const IN = { N: ['nw', 'sw'], W: ['sw', 'se'], S: ['se', 'ne'], E: ['ne', 'nw'] }, RIGHT = { N: 'W', W: 'S', S: 'E', E: 'N' }, AHEAD = { N: 'S', S: 'N', W: 'E', E: 'W' }, turn = (a, b) => (RIGHT[a] === b ? [IN[a][0]] : AHEAD[a] === b ? IN[a] : [...IN[a], IN[AHEAD[a]][0]]);
const ways = new Map();
/** the squares a car takes from street a to street b, with the lane it leaves by */
export function squares(map, a, b) {
  const id = map + '' + a + b; let w = ways.get(id); if (w) return w; const A = CROSS[map][a], B = CROSS[map][b];
  if (map === 1 || low(a) === low(b)) w = [...turn(A, B).map(q => (low(a) && map === 2 ? 'l' : 'u') + q), 'out' + b];
  else { const down = low(b); w = [...turn(A, down ? 'S' : 'N').map(q => (down ? 'u' : 'l') + q), down ? 'down' : 'up', ...turn(down ? 'N' : 'S', B).map(q => (down ? 'l' : 'u') + q), 'out' + b]; }
  ways.set(id, w); return w;
}
export const touch = (st, [a, b], [c, d]) => a === c || squares(st.map, a, b).some(q => squares(st.map, c, d).includes(q));
export const fresh = st => ({ p: st.in.map(() => 0), g: [], n: 1 });
export const exit = (st, s, i) => st.in[i]?.[s.p[i]] ?? -1;
export const joins = (st, s, i) => s.g.every(w => !touch(st, w, [i, exit(st, s, i)]));
export const can = (st, s, i) => exit(st, s, i) >= 0 && (joins(st, s, i) || s.n < st.max);
export const apply = (st, s, i) => { const w = [i, exit(st, s, i)], j = joins(st, s, i), p = [...s.p]; p[i]++; return { p, g: j ? [...s.g, w] : [w], n: j ? s.n : s.n + 1 }; };
export const left = (st, s) => st.in.reduce((n, r, i) => n + r.length - s.p[i], 0);
export const won = (st, s) => !left(st, s);
export const key = s => s.p.join('') + '|' + s.n + '|' + s.g.map(w => w.join('')).sort().join('.');
export const moves = (st, s) => st.in.map((_, i) => i).filter(i => can(st, s, i)).map(m => ({ m, s: apply(st, s, m) }));
const memo = new WeakMap();
/** the fewest signals still to be opened after this one, and the car that begins that way */
export function best(st, s) {
  let M = memo.get(st); if (!M) memo.set(st, M = new Map()); const k = s.p.join('') + '|' + s.g.map(w => w.join('')).sort().join('.'), had = M.get(k); if (had) return had; if (won(st, s)) { const o = { v: 0, m: null }; M.set(k, o); return o; }
  // to let a car join is never worse than to leave it, so a new signal opens only when none can
  const all = st.in.map((_, i) => i).filter(i => exit(st, s, i) >= 0), J = all.filter(i => joins(st, s, i)); let o = { v: 99, m: null };
  for (const i of J.length ? J : all) { const v = best(st, { ...apply(st, s, i), n: 0 }).v + (J.length ? 0 : 1); if (v < o.v) o = { v, m: i }; } M.set(k, o); return o;
}
export const hint = (st, s) => { const b = best(st, s); return s.n + b.v > st.max ? { back: 1 } : b.m; };
