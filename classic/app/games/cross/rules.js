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
/* mud: a street under mud. Who leaves it goes slowly, and so has a signal alone */
export const touch = (st, [a, b], [c, d]) => a === c || (st.mud !== undefined && (a === st.mud || c === st.mud)) || squares(st.map, a, b).some(q => squares(st.map, c, d).includes(q));
export const fresh = st => ({ p: st.in.map(() => 0), g: [], n: 1 });
export const exit = (st, s, i) => st.in[i]?.[s.p[i]] ?? -1;
/* pair: [[street, place in its row], [street, place]]: two cars of one wedding. They go together, at one touch, in one signal, and only when both stand first. amb: [street, place, signal]: an ambulance that must be gone in that signal at the latest */
const inPair = (st, i, j) => { if (st.pair) for (const [a, b] of st.pair) { if (a[0] === i && a[1] === j) return b; if (b[0] === i && b[1] === j) return a; } return null; };
/** the street of the other car of the first car of street i: -1 if it has none, -2 if the other does not stand first yet */
export const mate = (st, s, i) => { const o = inPair(st, i, s.p[i]); return !o ? -1 : s.p[o[0]] === o[1] ? o[0] : -2; };
/** how many more signals may be opened before the ambulance is late; a large number when none waits */
export const hurry = (st, s) => (st.amb && s.p[st.amb[0]] <= st.amb[1] ? st.amb[2] - s.n : 99);
/** who goes at one touch: [[street, exit]], two of them for a wedding */
export const cars = (st, s, i) => { const m = mate(st, s, i), w = [[i, exit(st, s, i)]]; if (m >= 0) w.push([m, exit(st, s, m)]); return w; };
export const joins = (st, s, i) => mate(st, s, i) !== -2 && cars(st, s, i).every(c => s.g.every(w => !touch(st, w, c)));
/** why the first car of a street cannot go: null when it can */
export const why = (st, s, i) => (mate(st, s, i) === -2 ? 'mate' : joins(st, s, i) ? null : s.n >= st.max ? 'out' : hurry(st, s) <= 0 ? 'amb' : null);
export const can = (st, s, i) => exit(st, s, i) >= 0 && !why(st, s, i);
export const apply = (st, s, i) => { const c = cars(st, s, i), j = joins(st, s, i), p = [...s.p]; for (const [a] of c) p[a]++; return { p, g: j ? [...s.g, ...c] : c, n: j ? s.n : s.n + 1 }; };
export const left = (st, s) => st.in.reduce((n, r, i) => n + r.length - s.p[i], 0);
export const won = (st, s) => !left(st, s);
export const key = s => s.p.join('') + '|' + s.n + '|' + s.g.map(w => w.join('')).sort().join('.');
export const moves = (st, s) => st.in.map((_, i) => i).filter(i => can(st, s, i)).map(m => ({ m, s: apply(st, s, m) }));
const memo = new WeakMap();
/** the fewest signals still to be opened after this one, and the car that begins that way; 99 when it cannot be done */
export function best(st, s) {
  let M = memo.get(st); if (!M) memo.set(st, M = new Map()); const h = hurry(st, s), k = s.p.join('') + '|' + s.g.map(w => w.join('')).sort().join('.') + (h < 99 ? '|' + h : ''), had = M.get(k); if (had) return had; if (won(st, s)) { const o = { v: 0, m: null }; M.set(k, o); return o; }
  // to let a car join is never worse than to leave it, so a new signal opens only when none can
  const all = st.in.map((_, i) => i).filter(i => exit(st, s, i) >= 0 && mate(st, s, i) !== -2), J = all.filter(i => joins(st, s, i)); let o = { v: 99, m: null };
  for (const i of J.length ? J : h > 0 ? all : []) { const v = best(st, apply(st, s, i)).v + (J.length ? 0 : 1); if (v < o.v) o = { v: Math.min(99, v), m: i }; } M.set(k, o); return o;
}
export const hint = (st, s) => { const b = best(st, s); return s.n + b.v > st.max ? { back: 1 } : b.m; };
