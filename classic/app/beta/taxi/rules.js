// The market taxi. The rules alone: no drawing, no sound, no words.
// a stage: n columns, m rows, s the garage or where the taxi begins, a the passengers, b their houses in the same order, w the shut squares, cap the seats, home: back to the garage at the end, par: the fuel, and the shortest road there is.
// a state is the road driven so far, square by square, the first being the start. All else is read from it.
export const side = (st, p, d) => {
  const x = (p % st.n) + [0, 1, 0, -1][d],
    y = ((p / st.n) | 0) + [-1, 0, 1, 0][d],
    q = y * st.n + x;
  return x < 0 || y < 0 || x >= st.n || y >= st.m || st.w.includes(q) ? -1 : q;
};
export const next = (st, p) => [0, 1, 2, 3].map(d => side(st, p, d)).filter(q => q >= 0);
const bits = x => {
  let c = 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
};
/** coming to square p with `on` aboard and `dn` at home: who waits gets in when a seat is free, who lives here gets out */
export function enter(st, p, on, dn) {
  const u = st.a.indexOf(p),
    h = st.b.indexOf(p);
  if (u >= 0 && !(((on | dn) >> u) & 1) && bits(on) < st.cap) on |= 1 << u;
  if (h >= 0 && (on >> h) & 1) {
    on ^= 1 << h;
    dn |= 1 << h;
  }
  return [on, dn];
}
/** who is aboard and who is home after `k` squares of the road */
export function read(st, s, k = s.length - 1) {
  let on = 0,
    dn = 0;
  for (let i = 1; i <= k; i++) [on, dn] = enter(st, s[i], on, dn);
  return { p: s[k], on, dn, left: st.par - k };
}
export const ended = (st, p, dn) => dn === (1 << st.a.length) - 1 && (!st.home || p === st.s);
export const fresh = st => [st.s];
export const won = (st, s) => {
  const r = read(st, s);
  return ended(st, r.p, r.dn);
};
export const apply = (st, s, q) => [...s, q];
export const moves = (st, s) => (won(st, s) || s.length > st.par ? [] : next(st, s[s.length - 1]).map(q => ({ m: q, s: [...s, q] })));
export const key = s => s.join();
/** the last square was driven for nothing: back where it came from, with nobody in or out. Such a step is taken back, not paid for */
export const idle = (st, s, q) => {
  const k = s.length - 1;
  if (k < 1 || s[k - 1] !== q) return false;
  const a = read(st, s, k - 1),
    b = read(st, s, k);
  return a.on === b.on && a.dn === b.dn;
};
const far = new WeakMap();
/** squares between any two places */
export function dist(st, a, b) {
  let T = far.get(st);
  if (!T) far.set(st, (T = {}));
  if (!T[a]) {
    const d = (T[a] = Array(st.n * st.m).fill(999)),
      q = [a];
    d[a] = 0;
    for (const p of q)
      for (const v of next(st, p))
        if (d[v] > 900) {
          d[v] = d[p] + 1;
          q.push(v);
        }
  }
  return T[a][b];
}
/** what the eye can count: the longest errand still to do, taken alone. With less fuel than this the lamp lights */
export function need(st, r) {
  const h = st.home ? st.s : -1;
  let f = h >= 0 ? dist(st, r.p, h) : 0;
  for (let i = 0; i < st.a.length; i++)
    if (!((r.dn >> i) & 1))
      f = Math.max(
        f,
        ((r.on >> i) & 1 ? dist(st, r.p, st.b[i]) : dist(st, r.p, st.a[i]) + dist(st, st.a[i], st.b[i])) +
          (h >= 0 ? dist(st, st.b[i], h) : 0)
      );
  return f;
}
/** the shortest road from here to the end, or null if the fuel is not enough */
export function way(st, r) {
  const id = (p, o, d) => (p * 64 + o) * 64 + d,
    from = new Map([[id(r.p, r.on, r.dn), null]]);
  let L = [[r.p, r.on, r.dn]];
  if (ended(st, r.p, r.dn)) return [];
  for (let t = 1; t <= r.left; t++) {
    const N = [];
    for (const [p, o, d] of L)
      for (const q of next(st, p)) {
        const [x, y] = enter(st, q, o, d),
          k = id(q, x, y);
        if (from.has(k)) continue;
        from.set(k, id(p, o, d));
        if (ended(st, q, y)) {
          const W = [];
          let c = k;
          while (from.get(c) !== null) {
            W.unshift(Math.floor(c / 4096));
            c = from.get(c);
          }
          return W;
        }
        N.push([q, x, y]);
      }
    L = N;
  }
  return null;
}
/** help, from the idea to the step. good: how many squares of the road still lead to an answer. Else: the road, the place to go to now, and what is hard about it */
export function hint(st, s) {
  const r = read(st, s),
    W = way(st, r);
  if (!W) {
    let k = s.length - 2;
    while (k > 0 && !way(st, read(st, s, k))) k--;
    return { good: k, back: s.length - 1 - k };
  }
  let on = r.on,
    dn = r.dn,
    goal = W[W.length - 1],
    who = -1,
    up = false;
  for (const q of W) {
    const [x, y] = enter(st, q, on, dn);
    if (x !== on || y !== dn) {
      goal = q;
      up = y === dn;
      who = Math.log2(up ? x ^ on : y ^ dn) | 0;
      break;
    }
  }
  const full = bits(r.on) >= st.cap,
    waits = st.a.filter((_, i) => !(((r.on | r.dn) >> i) & 1)),
    homes = st.b.filter((_, i) => (r.on >> i) & 1),
    open = [...(full ? [] : waits), ...homes],
    near = Math.min(...open.map(q => dist(st, r.p, q)));
  const why =
    who < 0
      ? 'garage'
      : up && homes.length
        ? 'load'
        : !up && !full && waits.length
          ? 'drop'
          : dist(st, r.p, goal) > near
            ? 'far'
            : full && W.slice(0, W.indexOf(goal)).some(q => waits.includes(q))
              ? 'pass'
              : up
                ? 'first'
                : 'house';
  return { way: W, goal, who, up, why };
}
