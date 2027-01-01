// The ladder of the tide. The rules alone: no drawing, no sound, no words.
// land: a height for every cell, 0 to 5; r is a raft, whose deck is one above the water. A cell is dry while it is higher than the water.
// Someone walks to any cell he can reach, a step up or down one height at most: that is one move, m = [who, cell]. Whoever stands on a wheel sets the water, 0 to 3: m = ['w', level]
// Second showing, latch: [place, cell]: that cell is open only while somebody else stands at the place; he does not leave it while anyone is in the cell. Third: a third one walks too, and has a goal of his own
// narrow cells let only the small one in. s = [water, the place of each]. goal: the place of each. small: which of them is the small one
export const W = 7, H = 8, A = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const high = (st, c, w) => st.land[c] === 'r' ? w + 1 : +st.land[c];
export const dry = (st, c, w) => high(st, c, w) > w;
/** is the latched cell open to this one */
export const open = (st, s, i) => !st.latch || s.some((c, j) => j && j !== i + 1 && c === st.latch[0]);
export const fresh = st => [st.w, ...st.at];
/** every cell this one can walk to, and from where he came to it */
export function reach(st, s, i) {
  const w = s[0], shut = open(st, s, i) ? -1 : st.latch[1], from = new Map([[s[i + 1], -1]]), q = [s[i + 1]];
  for (const c of q) { const h = high(st, c, w), x = c % W, y = c / W | 0; for (let d = 0; d < 4; d++) { const u = x + DX[d], v = y + DY[d], n = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || from.has(n) || n === shut || !dry(st, n, w) || Math.abs(high(st, n, w) - h) > 1 || st.narrow.includes(n) && i !== st.small) continue; from.set(n, c); q.push(n); } }
  return from;
}
export const path = (st, s, i, to) => { const f = reach(st, s, i), o = []; if (!f.has(to)) return null; for (let c = to; c !== -1; c = f.get(c)) o.unshift(c); return o; };
export const manned = (st, s) => st.wheels.some(c => s.indexOf(c, 1) > 0);
/** who would stand in the water at this level */
export const wet = (st, s, w) => s.slice(1).flatMap((c, i) => dry(st, c, w) ? [] : [i]);
export const apply = (st, s, [a, b]) => { const n = s.slice(); n[a === 'w' ? 0 : a + 1] = b; return n; };
/** he holds the latch for one who is in the cell */
export const keeps = (st, s, i) => !!st.latch && s[i + 1] === st.latch[0] && s.some((c, j) => j && j !== i + 1 && c === st.latch[1]);
export const why = (st, s, [a, b]) => { if (a === 'w') return b === s[0] ? 'same' : !manned(st, s) ? 'wheel' : wet(st, s, b).length ? 'wet' : null; if (s[a + 1] === b) return 'same'; if (keeps(st, s, a)) return 'keep'; if (s.indexOf(b, 1) > 0) return 'busy'; if (reach(st, s, a).has(b)) return null; return !dry(st, b, s[0]) ? 'deep' : st.narrow.includes(b) && a !== st.small ? 'slim' : st.latch && b === st.latch[1] && !open(st, s, a) ? 'latch' : 'far'; };
export const moves = (st, s) => { const o = []; for (let i = 0; i < s.length - 1; i++) if (!keeps(st, s, i)) for (const c of reach(st, s, i).keys()) if (s.indexOf(c, 1) < 0) o.push({ m: [i, c], s: apply(st, s, [i, c]) }); if (manned(st, s)) for (let w = 0; w < 4; w++) if (w !== s[0] && !wet(st, s, w).length) o.push({ m: ['w', w], s: apply(st, s, ['w', w]) }); return o; };
export const won = (st, s) => st.goal.every((c, i) => s[i + 1] === c);
export const key = s => s.join();
/** how many cells each has to go, straight over the ground */
export const near = (st, s) => st.goal.reduce((z, c, i) => z + Math.abs(c % W - s[i + 1] % W) + Math.abs((c / W | 0) - (s[i + 1] / W | 0)), 0);
export const plain = st => { if (st.show > 2) return { ...st, at: st.at.slice(0, 2), goal: st.goal.slice(0, 2) }; const { latch, ...o } = st; return o; };
