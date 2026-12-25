// The tilted box. The rules alone: no drawing, no sound, no words.
// s = { r: quarter turns with the clock; at: the place of each piece in the box }
// a stage: walls; pieces: their sizes (0 is the key); glass: which one is the bottle, or none; gate and plate: the gate and its button, or none; lock; mag: the magnet, or none.
export const N = 7, SAFE = 3, G = [[0, 1], [1, 0], [0, -1], [-1, 0]];
export const cells = (st, i, p) => { const [w, h] = st.pieces[i], o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.push(p + y * N + x); return o; };
export const fresh = st => ({ r: 0, at: st.at.slice() });
/** the gate is open while a piece rests on the button or stands in the gate itself */
export const opened = (st, at) => st.gate === undefined || at.some((p, i) => cells(st, i, p).some(c => c === st.plate || c === st.gate));
/** the magnet draws the weights alone: not the golden key, not the bottle */
export const iron = (st, i) => i > 0 && i !== st.glass;
export const onMag = (st, at) => st.mag === undefined ? [] : at.map((p, i) => i).filter(i => iron(st, i) && cells(st, i, at[i]).includes(st.mag));
/** all fall together, cell by cell, until they rest. Gives how far each fell.
 * free: began this turn on the magnet and is let go. held: caught by it while sliding in this turn, and hangs there until the next */
export function fall(st, at, r, open = true, free = onMag(st, at), held = new Set()) {
  const [dx, dy] = G[r], n = at.length, pos = at.slice(), dist = at.map(() => 0);
  for (;;) { const own = new Map(); pos.forEach((p, i) => cells(st, i, p).forEach(c => own.set(c, i))); const stuck = new Set(onMag(st, pos).filter(i => !free.includes(i))); stuck.forEach(i => held.add(i)); const hold = pos.map((p, i) => cells(st, i, p).map(c => { const x = c % N + dx, y = (c / N | 0) + dy, q = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || st.walls.includes(q) || !open && q === st.gate) return -1; const o = own.get(q); return o === undefined || o === i ? -2 : o; }).filter(o => o !== -2));
    for (let ch = true; ch;) { ch = false; for (let i = 0; i < n; i++) if (!stuck.has(i) && hold[i].some(o => o === -1 || stuck.has(o))) { stuck.add(i); ch = true; } }
    if (stuck.size === n) return { at: pos, dist, held: [...held] }; for (let i = 0; i < n; i++) if (!stuck.has(i)) { pos[i] += dy * N + dx; dist[i]++; } }
}
/** a quarter turn in steps: the pieces fall with the gate as it is; if it opens once they rest, what is above falls on */
export function turn(st, s, m) {
  const r = (s.r + m) % 4, steps = []; const free = onMag(st, s.at), held = new Set(); let at = s.at, open = opened(st, at), broke = false;
  for (;;) { const f = fall(st, at, r, open, free, held); steps.push({ from: at, ...f, open }); if (st.glass !== undefined && f.dist[st.glass] > SAFE) { broke = true; break; } at = f.at; const o = opened(st, at), was = open; open = o; if (!o || was) break; }
  return { r, at, steps, broke, held: [...held] };
}
/** m: 1 with the clock, 3 against it. null when the bottle breaks */
export const apply = (st, s, m) => { const t = turn(st, s, m); return t.broke ? null : { r: t.r, at: t.at }; };
export const moves = (st, s) => [1, 3].map(m => ({ m, s: apply(st, s, m) })).filter(x => x.s);
export const won = (st, s) => s.at[0] === st.lock;
export const key = s => s.at.reduce((a, p) => a * 49 + p, s.r);
