// الصندوق المائل: القواعد. s = { r: ربع الدورة مع الساعة, at: موضع كل قطعة في إطار الصندوق }
export const N = 7, G = [[0, 1], [1, 0], [0, -1], [-1, 0]];
export const cells = (st, i, p) => { const [w, h] = st.pieces[i], o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.push(p + y * N + x); return o; };
export const fresh = st => ({ r: 0, at: st.at.slice() });
/** يسقط كل شيء معًا خانة بعد خانة حتى يستقر. يعيد مسافة سقوط كل قطعة */
export function fall(st, at, r) {
  const [dx, dy] = G[r], n = at.length, pos = at.slice(), dist = at.map(() => 0);
  for (;;) { const own = new Map(); pos.forEach((p, i) => cells(st, i, p).forEach(c => own.set(c, i))); const stuck = new Set(), hold = pos.map((p, i) => cells(st, i, p).map(c => { const x = c % N + dx, y = (c / N | 0) + dy, q = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || st.walls.includes(q)) return -1; const o = own.get(q); return o === undefined || o === i ? -2 : o; }).filter(o => o !== -2));
    for (let ch = true; ch;) { ch = false; for (let i = 0; i < n; i++) if (!stuck.has(i) && hold[i].some(o => o === -1 || stuck.has(o))) { stuck.add(i); ch = true; } }
    if (stuck.size === n) return { at: pos, dist }; for (let i = 0; i < n; i++) if (!stuck.has(i)) { pos[i] += dy * N + dx; dist[i]++; } }
}
/** m: 1 مع الساعة، 3 عكسها */
export const apply = (st, s, m) => { const r = (s.r + m) % 4; return { r, at: fall(st, s.at, r).at }; };
export const moves = (st, s) => [1, 3].map(m => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => s.at[0] === st.lock;
export const key = s => s.at.reduce((a, p) => a * 49 + p, s.r);
