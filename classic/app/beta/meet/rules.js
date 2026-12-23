// The rules of the twelve chapters; five of them are in rules-new.js. Each chapter has its own kind of play in K, and the stage names it by kind. What they share is at the end of the file.
// The two rooms are 7 by 5, and the same square has one number in both worlds. Ways: 0 up, 1 right, 2 down, 3 left
import { NEW } from './rules-new.js';
export const W = 7, H = 5, A = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const go = (c, d, h = H) => { const x = c % W + DX[d], y = (c / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= h ? -1 : y * W + x; };
const bits = x => { let n = 0; for (; x; x &= x - 1) n++; return n; };
/** walking by pulls: the move is [way, steps] */
const walker = step => ({
  step, same: (a, b) => a.w[0] === b.w[0] && a.w[1] === b.w[1], apply: (st, s, [d, n]) => { for (; n--;) s = step(st, s, d) || s; return s; },
  moves: (st, s) => [0, 1, 2, 3].flatMap(d => { const o = []; let a = s; for (let n = 1; n < 9; n++) { const b = step(st, a, d); if (b.w[0] === a.w[0] && b.w[1] === a.w[1]) break; o.push({ m: [d, n], s: b }); a = b; } return o; })
});
export const K = {
  // 1. The shared crate: they move together, and the crate is one thing in both worlds that moves only if its way is free in both
  box: { ...walker((st, s, d) => {
    const t = [0, 1].map(r => go(s.w[r], d)), ok = [0, 1].map(r => t[r] >= 0 && !st.walls[r].includes(t[r])), bx = [-1, -1], to = [-1, -1];
    for (const r of [0, 1]) if (ok[r] && (bx[r] = s.b.indexOf(t[r])) >= 0) { const c = go(t[r], d); if (c < 0 || st.walls[0].includes(c) || st.walls[1].includes(c) || s.b.includes(c) || s.w.includes(c) || c === st.rift || st.mem.includes(c)) ok[r] = false; else to[r] = c; }
    for (const r of [0, 1]) if (ok[r] && bx[r] >= 0 && ok[1 - r] && t[1 - r] === to[r]) ok[1 - r] = false;
    const w = s.w.slice(), b = s.b.slice(); let k = s.k; for (const r of [0, 1]) if (ok[r]) { w[r] = t[r]; if (bx[r] >= 0) b[bx[r]] = to[r]; if (t[r] === st.mem[r]) k |= 1 << r; } return { w, b, k };
  }), fresh: st => ({ w: st.at.slice(), b: st.box.slice(), k: 0 }), won: (st, s) => s.k === 3 && s.w[0] === st.rift && s.w[1] === st.rift, key: s => s.w.join() + '|' + s.b.join() + '|' + s.k },
  // 2. The echo: she moves, and he repeats each step three steps later. The door gate[r] in world r opens while the other stands on plate[r] in their own world. A step of hers that is stopped does not count
  echo: { ...walker((st, s, d) => {
    const can = (r, k) => { const t = go(s.w[r], k); return t < 0 || st.walls[r].includes(t) || t === st.gate[r] && s.w[1 - r] !== st.plate[r] ? -1 : t; }, t = can(0, d); if (t < 0) return s;
    const q = s.q.slice(), w = [t, s.w[1]]; let k = s.k; if (q.length === 3) { const f = can(1, q.shift()); if (f >= 0) w[1] = f; } q.push(d); for (const r of [0, 1]) if (w[r] !== s.w[r] && w[r] === st.mem[r]) k |= 1 << r; return { w, b: [], k, q };
  }), fresh: st => ({ w: st.at.slice(), b: [], k: 0, q: [] }), won: (st, s) => s.k === 3 && s.w[0] === st.rift && s.w[1] === st.rift, key: s => s.w.join() + '|' + s.k + '|' + s.q.join('') },
  // 3. The mirrors: s holds the turn of each mirror as bits; a one is «/» in her world and «\» in his. Each ray must pass its half of the photo gem and then reach the crack
  light: { fresh: st => st.at, moves: (st, s) => st.mir.map((_, m) => ({ m, s: s ^ 1 << m })), apply: (st, s, m) => s ^ 1 << m, won: (st, s) => beam(st, s, 0).ok && beam(st, s, 1).ok, key: s => String(s) },
  // 4. The scale: s holds the side of each thing as bits, zero is hers. A move is one thing that crosses, and it cannot if the weights would differ by more than tol or one side would hold more than cap
  scale: { fresh: () => 15, moves: (st, s) => st.w.map((_, m) => ({ m, s: s ^ 1 << m })).filter(x => !refuse(st, x.s)), apply: (st, s, m) => s ^ 1 << m, won: (st, s) => s === 240, key: s => String(s) },
  // 5. The thread: one line covers every square of both rooms, passes the keepsakes in order and ends with him. The crack takes it to the other room at once. A place = the room * 35 + the square
  thread: {
    fresh: st => ({ p: [st.at[0]] }), apply: (st, s, [d, n]) => { for (; n--;) s = extend(st, s, d) || s; return s; }, moves: (st, s) => [0, 1, 2, 3].flatMap(d => { const o = []; let a = s; for (let n = 1; n < 8; n++) { a = extend(st, a, d); if (!a) break; o.push({ m: [d, n], s: a }); } return o; }),
    won: (st, s) => s.p.length === size(st) && s.p[s.p.length - 1] === A + st.at[1], key: s => s.p.join(), count: (st, s) => turns(s.p),
    hint(st, s) { let z = K.thread.fresh(st); const all = K.thread.fresh(st); for (const m of st.sol) z = K.thread.apply(st, z, m); let i = 1; while (i < s.p.length && s.p[i] === z.p[i]) i++; return i < s.p.length ? { back: i } : { to: z.p[i], from: z.p[i - 1], all }; }
  },
  // 6. The photograph: s is the order of the nine pieces. Each handle turns the four pieces round it one way only: right on her side, left on his
  photo: { fresh: st => st.at.slice(), moves: (st, s) => [0, 1, 2, 3].map(m => ({ m, s: turn(s, m) })), apply: (st, s, m) => turn(s, m), won: (st, s) => s.every((p, i) => p === i), key: s => s.join(''), hint(st, s) { const D = far(), v = D.get(s.join('')); for (let m = 0; m < 4; m++) if (D.get(turn(s, m).join('')) < v) return m; return null; } },
  // 7. The meeting: one room, 7 by 9. They move together, he the other way up and down, and every square one leaves falls. They win when they stand side by side with both rings
  last: { ...walker((st, s, d) => {
    const t = [0, 1].map(r => go(s.w[r], r && !(d & 1) ? 2 - d : d, 9)), ok = t.map(c => c >= 0 && !st.walls.includes(c) && !s.x.includes(c)); if (ok[0] && ok[1] && t[0] === t[1]) return s; for (const r of [0, 1]) if (t[r] === s.w[1 - r]) ok[r] = false; if (!ok[0] && !ok[1]) return s;
    const w = s.w.slice(), x = s.x.slice(); let k = s.k; for (const r of [0, 1]) if (ok[r]) { x.push(w[r]); w[r] = t[r]; if (t[r] === st.mem[r]) k |= 1 << r; } return { w, b: [], k, x };
  }), fresh: st => ({ w: st.at.slice(), b: [], k: 0, x: [] }), won: (st, s) => { const [a, b] = s.w; return s.k === 3 && (Math.abs(a - b) === W || Math.abs(a - b) === 1 && (a / W | 0) === (b / W | 0)); }, key: s => s.w.join() + '|' + s.k + '|' + s.x.slice().sort((a, b) => a - b).join() },
  ...NEW
};
/** the road of the ray in world r: its squares in order, whether it passed the half photo, and whether it arrived */
export function beam(st, s, r) { let [c, d] = st.src[r], gem = false; const path = [c]; for (let n = 0; n < 90; n++) { const t = go(c, d); if (t < 0 || st.walls[r].includes(t) || t === st.src[r][0]) return { ok: false, gem, path, out: d }; c = t; path.push(c); if (c === st.gem[r]) gem = true; if (c === st.rift) return { ok: gem, gem, path, end: true }; const m = st.mir.indexOf(c); if (m >= 0) d = ((s >> m & 1) ^ r ? [1, 0, 3, 2] : [3, 2, 1, 0])[d]; } return { ok: false, gem, path }; }
export const gap = (st, s) => st.w.reduce((a, x, i) => a + (s >> i & 1 ? -x : x), 0);
/** why the crack refuses, or null if it lets through */
export const refuse = (st, s) => { const n = bits(s); return n > st.cap || 8 - n > st.cap ? 'cap' : Math.abs(gap(st, s)) > st.tol ? 'tol' : ''; };
export const size = st => 2 * A - st.walls[0].length - st.walls[1].length;
const riftAt = (st, p) => st.rifts.includes(p % A);
export function extend(st, s, d) { const p = s.p, e = p[p.length - 1], r = e / A | 0, c = go(e % A, d); if (c < 0 || st.walls[r].includes(c)) return null; const t = r * A + c, n = p.filter(q => st.marks.includes(q)).length, k = st.marks.indexOf(t), last = t === A + st.at[1]; if (p.includes(t) || k >= 0 && k !== n || last && p.length !== size(st) - 1) return null; return { p: riftAt(st, t) ? [...p, t, (t + A) % (2 * A)] : [...p, t] }; }
export const dirOf = (a, b) => [0, 1, 2, 3].find(d => go(a % A, d) === b % A);
export function turns(p) { let n = 0, l = -1; for (let i = 1; i < p.length; i++) { if (p[i] % A === p[i - 1] % A) continue; const d = dirOf(p[i - 1], p[i]); if (d !== l) n++; l = d; } return n; }
export const KNOB = [[0, 1, 4, 3], [1, 2, 5, 4], [3, 4, 7, 6], [4, 5, 8, 7]], SPIN = [-1, 1, -1, 1];
export function turn(s, k) { const o = s.slice(), q = KNOB[k]; for (let i = 0; i < 4; i++) o[q[(i + (SPIN[k] > 0 ? 1 : 3)) % 4]] = s[q[i]]; return o; }
let F; const far = () => { if (F) return F; const s0 = [0, 1, 2, 3, 4, 5, 6, 7, 8], q = [s0]; F = new Map([[s0.join(''), 0]]); for (const s of q) for (let k = 0; k < 4; k++) { const z = turn(turn(turn(s, k), k), k), y = z.join(''); if (!F.has(y)) { F.set(y, F.get(s.join('')) + 1); q.push(z); } } return F; };
let now = 'box'; const at = st => K[now = st.kind];
export const fresh = st => at(st).fresh(st), step = (st, s, d) => at(st).step(st, s, d), apply = (st, s, m) => at(st).apply(st, s, m), moves = (st, s) => at(st).moves(st, s), won = (st, s) => at(st).won(st, s), count = (st, s) => at(st).count?.(st, s);
export const key = s => K[now].key(s), same = (a, b) => K[now].same(a, b);
/** undefined means: search in the usual way */
export const hint = (st, s) => at(st).hint?.(st, s);
