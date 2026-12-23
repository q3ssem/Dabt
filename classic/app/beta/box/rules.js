// The tilting box: the rules. s = { r: quarters turned with the clock, at: the place of each piece in the frame of the box }
// The stage: walls squares of wood, pieces sizes of the pieces (0 is the key), glass the number of the bottle or none, gate the square of the gate and plate that of its button or none, lock the square of the lock.
export const N = 7, SAFE = 3, G = [[0, 1], [1, 0], [0, -1], [-1, 0]];
export const cells = (st, i, p) => { const [w, h] = st.pieces[i], o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.push(p + y * N + x); return o; };
export const fresh = st => ({ r: 0, at: st.at.slice() });
/** the gate is open while a piece rests on the button, or stands in the gate itself */
export const opened = (st, at) => st.gate === undefined || at.some((p, i) => cells(st, i, p).some(c => c === st.plate || c === st.gate));
/** everything falls together, square after square, until it rests. Gives how far each piece fell */
export function fall(st, at, r, open = true) {
  const [dx, dy] = G[r], n = at.length, pos = at.slice(), dist = at.map(() => 0);
  for (;;) { const own = new Map(); pos.forEach((p, i) => cells(st, i, p).forEach(c => own.set(c, i))); const stuck = new Set(), hold = pos.map((p, i) => cells(st, i, p).map(c => { const x = c % N + dx, y = (c / N | 0) + dy, q = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || st.walls.includes(q) || !open && q === st.gate) return -1; const o = own.get(q); return o === undefined || o === i ? -2 : o; }).filter(o => o !== -2));
    for (let ch = true; ch;) { ch = false; for (let i = 0; i < n; i++) if (!stuck.has(i) && hold[i].some(o => o === -1 || stuck.has(o))) { stuck.add(i); ch = true; } }
    if (stuck.size === n) return { at: pos, dist }; for (let i = 0; i < n; i++) if (!stuck.has(i)) { pos[i] += dy * N + dx; dist[i]++; } }
}
/** a quarter turn in stages: the pieces fall with the gate as it is, and if it opens once they rest, what is above it goes on falling */
export function turn(st, s, m) {
  const r = (s.r + m) % 4, steps = []; let at = s.at, open = opened(st, at), broke = false;
  for (;;) { const f = fall(st, at, r, open); steps.push({ from: at, ...f, open }); if (st.glass !== undefined && f.dist[st.glass] > SAFE) { broke = true; break; } at = f.at; const o = opened(st, at), was = open; open = o; if (!o || was) break; }
  return { r, at, steps, broke };
}
/** m: 1 with the clock, 3 against it. null if the bottle breaks */
export const apply = (st, s, m) => { const t = turn(st, s, m); return t.broke ? null : { r: t.r, at: t.at }; };
export const moves = (st, s) => [1, 3].map(m => ({ m, s: apply(st, s, m) })).filter(x => x.s);
export const won = (st, s) => s.at[0] === st.lock;
export const key = s => s.at.reduce((a, p) => a * 49 + p, s.r);
