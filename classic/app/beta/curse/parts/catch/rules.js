// The pocket of the catcher. Rules alone. Pockets joined by necks; a catcher goes from pocket to pocket, narrow or wide, and changes its shape only in a roomy pocket.
// The board: room: 20 marks, four across and five down, '#' stone, '.' a pocket, 'o' a roomy one; necks: [a, b, width]; rings: [pocket, shape that holds it, width with it, wanted]; home: the pocket under the surface.
// Empty, the catcher is 1 wide when narrow (shape 0) and 2 when wide (shape 1). It takes a ring when it comes to it in the right shape and has none; it leaves the ring when it changes shape. A ring brought home is out. Nothing is carried over another ring.
// Second showing, sheath: a pocket where a sheath is put on or left: with it an empty catcher is one wider and a laden one is one narrower. Third, slit: two pockets; where the mate stands the shape can be changed though there is no room.
// s = [catcher, shape, ring held or -1, sheath, mate, where each ring is or -1 when out or held]. m = ['go', pocket], ['turn'], ['sheath'] or ['by', which].
export const fresh = st => [st.home, 0, -1, 0, 0, ...st.rings.map(r => r[0])];
export const wide = (st, s) => s[2] >= 0 ? Math.max(1, st.rings[s[2]][2] - s[3]) : 1 + s[1] + s[3];
const lies = (s, c) => s.indexOf(c, 5) - 5;
/** takes what lies here, or lets go at home */
const settle = (st, n) => { const r = lies(n, n[0]); if (n[2] >= 0 && n[0] === st.home) n[2] = -1; else if (n[2] < 0 && r >= 0 && st.rings[r][1] === n[1]) { n[2] = r; n[5 + r] = -1; } return n; };
export const why = (st, s, [a, b]) => {
  if (a === 'by') return !st.slit || b === s[4] ? 'same' : null; if (a === 'sheath') return st.sheath === undefined ? 'same' : s[0] !== st.sheath ? 'rack' : null;
  if (a === 'turn') return st.room[s[0]] === 'o' || st.slit && st.slit[s[4]] === s[0] ? null : 'room'; if (b === s[0]) return 'same';
  const k = st.necks.find(([x, y]) => x === s[0] && y === b || y === s[0] && x === b); return !k ? 'far' : wide(st, s) > k[2] ? 'neck' : s[2] >= 0 && lies(s, b) >= 0 ? 'ring' : null;
};
export const apply = (st, s, [a, b]) => { const n = s.slice(); if (a === 'by') n[4] = b; else if (a === 'sheath') n[3] = 1 - s[3]; else if (a === 'turn') { n[1] = 1 - s[1]; if (s[2] >= 0) { n[5 + s[2]] = s[0]; n[2] = -1; } settle(st, n); } else { n[0] = b; settle(st, n); } return n; };
export const moves = (st, s) => [...[...st.room].flatMap((v, i) => v === '#' ? [] : [['go', i]]), ['turn'], ...(st.sheath === undefined ? [] : [['sheath']]), ...(st.slit ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
const ways = new WeakMap();
/** steps from home by any neck */
export const far = st => { let D = ways.get(st); if (!D) { D = Array(20).fill(99); D[st.home] = 0; const q = [st.home]; for (const a of q) for (const [x, y] of st.necks) for (const [u, v] of [[x, y], [y, x]]) if (u === a && D[v] === 99) { D[v] = D[a] + 1; q.push(v); } ways.set(st, D); } return D; };
export const near = (st, s) => st.rings.reduce((z, r, i) => z + (!r[3] ? 0 : s[2] === i ? far(st)[s[0]] : s[5 + i] >= 0 ? far(st)[s[5 + i]] : 0), 0);
export const won = (st, s) => st.rings.every((r, i) => !r[3] || s[2] !== i && s[5 + i] < 0);
export const key = s => s.join();
export const plain = st => { const { slit, ...o } = st; if (st.show > 2) return o; const { sheath, ...q } = o; return q; };
