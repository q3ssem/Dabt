// The hour of crossing: every car goes from square to square, one a beat, and may set out later. No two may be in one square on the same beat, and none in a square while it is shut. The rules alone.
// a stage: routes (the squares each car passes, in order), lim the most beats a car may wait, shut [beat, square], at where each square lies on the map.
export const fresh = st => st.routes.map(() => 0);
export const beats = st => st.routes[0].length + st.lim;
export const apply = (st, s, [i, v]) => s.map((x, k) => (k === i ? v : x));
export const moves = (st, s) =>
  s.flatMap((v, i) =>
    Array.from({ length: st.lim + 1 }, (_, w) => w)
      .filter(w => w !== v)
      .map(w => ({ m: [i, w], s: apply(st, s, [i, w]) }))
  );
/** every clash: { t the beat, at the square, cars, shut } */
export function clashes(st, s) {
  const o = [];
  for (let t = 0; t < beats(st); t++) {
    const by = new Map();
    st.routes.forEach((r, i) => {
      const q = r[t - s[i]];
      if (q !== undefined) by.set(q, [...(by.get(q) || []), i]);
    });
    for (const [at, cars] of by) {
      const shut = st.shut.some(([a, b]) => a === t && b === at);
      if (cars.length > 1 || shut) o.push({ t, at, cars, shut });
    }
  }
  return o;
}
export const won = (st, s) => !clashes(st, s).length;
export const key = s => s.join();
const best = (st, s) => {
  let b = null,
    d = 99;
  for (const a of st.all) {
    const k = a.filter((v, i) => v !== s[i]).length;
    if (k < d) {
      d = k;
      b = a;
    }
  }
  return b;
};
export const hint = (st, s) => {
  const a = best(st, s),
    i = a.findIndex((v, k) => v !== s[k]);
  return { i, v: a[i], clash: clashes(st, s)[0] };
};
