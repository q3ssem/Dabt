// Strips of woven marks laid on a loom one after the other. The head of a strip lies on the tail of the cloth where the marks are the same, by one mark or more.
// st: { strips, pins: lengths at which a strip must end, end: the clasp }. A move is [strip, how many marks lie on each other]; the first strip lies on none.
export const cloth = (st, s) => s.reduce((t, [i, k]) => t + st.strips[i].slice(k), '');
/** every way strip i may be laid on the cloth */
export const laps = (t, b) => { if (!t) return [0]; const o = []; for (let k = 1; k < b.length && k <= t.length; k++) if (t.slice(-k) === b.slice(0, k)) o.push(k); return o; };
/** where every strip of the cloth ends */
export const ends = (st, s) => { let n = 0; return s.map(([i, k]) => (n += st.strips[i].length - k)); };
/** what stops it: past the clasp, or past a pin that no strip has reached */
export const why = (st, s, [i, k]) => { const E = ends(st, s), at = E.length ? E[E.length - 1] : 0, to = at + st.strips[i].length - k; if (to > st.end) return 'end'; return st.pins.some(p => p < to && !E.includes(p)) ? 'pin' : ''; };
export const fresh = () => [];
export const apply = (st, s, m) => [...s, m];
export const moves = (st, s) => { const t = cloth(st, s), o = []; st.strips.forEach((b, i) => { if (!s.some(x => x[0] === i)) for (const k of laps(t, b)) if (!why(st, s, [i, k])) o.push({ m: [i, k], s: [...s, [i, k]] }); }); return o; };
export const won = (st, s) => s.length === st.strips.length && ends(st, s).pop() === st.end && st.pins.every(p => ends(st, s).includes(p));
export const key = s => s.join(';');
const can = (st, s) => { if (won(st, s)) return []; for (const { m, s: n } of moves(st, s)) { const r = can(st, n); if (r) return [m, ...r]; } return null; };
export const hint = (st, s) => { let k = s.length, r; for (; !(r = can(st, s.slice(0, k))); k--); return k < s.length ? { back: s.length - k } : { m: r[0] }; };
