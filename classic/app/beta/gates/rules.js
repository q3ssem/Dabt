// The gates of the quarter: two springs, each with houses of its own. The rules alone: no drawing, no sound, no words.
// A stage: a grid w × h of meeting places; ways: channels between two places; stone: channels that take no board;
// over: [place, way, way] two channels that cross at a place without meeting, the first above the second;
// a, b: the houses of each spring, the spring itself first; par: how many boards there are, and no fewer can do it.
// s = the ways that are shut, in order. A move takes a board from one place to another: m = [from, to], and -1 is the rack.
const near = new WeakMap();
/** the ways out of every place: [the other place, the way] */
export const roads = st => {
  let o = near.get(st);
  if (!o) {
    o = Array.from({ length: st.w * st.h }, () => []);
    st.ways.forEach(([a, b], i) => {
      o[a].push([b, i]);
      o[b].push([a, i]);
    });
    near.set(st, o);
  }
  return o;
};
/** how far each place is from a place, over open ways; -1 where its water does not come */
export function reach(st, s, from) {
  const d = new Array(st.w * st.h).fill(-1),
    q = [from],
    R = roads(st);
  d[from] = 0;
  for (const p of q)
    for (const [t, i] of R[p])
      if (d[t] < 0 && !s.includes(i)) {
        d[t] = d[p] + 1;
        q.push(t);
      }
  return d;
}
export const fresh = () => [];
export const free = (st, i) => !st.stone?.includes(i);
export const apply = (st, s, [f, t]) => {
  const o = s.filter(i => i !== f);
  if (t >= 0) o.push(t);
  return o.sort((a, b) => a - b);
};
export const moves = (st, s) => {
  const o = [],
    to = st.ways.map((_, i) => i).filter(i => free(st, i) && !s.includes(i)),
    add = m => o.push({ m, s: apply(st, s, m) });
  if (s.length < st.par) to.forEach(t => add([-1, t]));
  for (const f of s) {
    add([f, -1]);
    to.forEach(t => add([f, t]));
  }
  return o;
};
export function won(st, s) {
  if (s.length > st.par) return false;
  const a = reach(st, s, st.a[0]),
    b = reach(st, s, st.b[0]);
  return a[st.b[0]] < 0 && st.a.every(p => a[p] >= 0) && st.b.every(p => b[p] >= 0);
}
export const key = s => s.join();
/** which water belongs to each place when all is done: 0 or 1 */
export function sides(st) {
  const a = reach(
    st,
    st.sol.map(m => m[1]),
    st.a[0]
  );
  return a.map(d => (d >= 0 ? 0 : 1));
}
/** what a hint may speak of: houses without their own water; boards that stand wrong; places whose water is worth telling, the most deceiving first */
export function hint(st, s) {
  const a = reach(st, s, st.a[0]),
    b = reach(st, s, st.b[0]),
    a0 = reach(st, [], st.a[0]),
    b0 = reach(st, [], st.b[0]),
    good = st.sol.map(m => m[1]),
    side = sides(st),
    used = new Set(st.ways.flat());
  const lie = p => (side[p] ? b0[p] - a0[p] : a0[p] - b0[p]),
    places = side
      .map((_, p) => p)
      .filter(p => used.has(p) && !st.a.includes(p) && !st.b.includes(p))
      .sort((p, q) => lie(q) - lie(p));
  return { dry: [...st.a.filter(p => a[p] < 0), ...st.b.filter(p => b[p] < 0)], wrong: s.filter(i => !good.includes(i)), places, side };
}
