// The reach of the grip. Rules alone. A climber on a wall of holds, with a left hand, a right hand, a left foot and a right foot; one of them is moved at a time, while the three others hold.
// The board: holds: [x, y, kind], y grows downward, kind 1 takes a hand, 2 a foot, 3 either; at: the holds of the four limbs; goal: the four holds of the ledge.
// Every hold carries one limb. After a move each hand has to be higher than each foot and at most ARM away from it, the hands at most WIDE apart, the feet too, and the left one never to the right of the right one.
// Second showing, fold: [hold, hold] a hinged hold: it stands out at the one place or at the other, and is turned only while nobody is on it. Third, loose: [hold, hold] two loose holds; only the one the mate props bears a limb.
// s = [four holds, fold, mate]. m = [limb, hold], ['fold'] or ['by', which]. Won when the four limbs are on the ledge.
export const ARM = 4.8, WIDE = 4;
export const fresh = st => [...st.at, 0, 0];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** is this hold there, and does it bear */
export const there = (st, s, h) => !(st.fold && st.fold[1 - s[4]] === h), bears = (st, s, h) => !(st.loose && st.loose[1 - s[5]] === h);
/** why the limb cannot be at that hold, with the limb that keeps it back: [word, limb] */
export const check = (st, s, i, h) => {
  const H = st.holds[h]; if (!there(st, s, h)) return ['shut']; if (!(H[2] & (i < 2 ? 1 : 2))) return ['kind']; const o = s.slice(0, 4).findIndex((c, j) => j !== i && c === h); if (o >= 0) return ['busy', o]; if (!bears(st, s, h)) return ['loose'];
  const k = i ^ 1, K = st.holds[s[k]]; if (far(H, K) > WIDE) return ['wide', k]; if (i & 1 ? H[0] < K[0] : H[0] > K[0]) return ['cross', k];
  for (const j of i < 2 ? [2, 3] : [0, 1]) { const J = st.holds[s[j]]; if (i < 2 ? H[1] >= J[1] : H[1] <= J[1]) return ['low', j]; if (far(H, J) > ARM) return ['arm', j]; } return null;
};
export const why = (st, s, [a, b]) => a === 'fold' ? !st.fold ? 'same' : s.slice(0, 4).includes(st.fold[s[4]]) ? 'on' : null : a === 'by' ? !st.loose || b === s[5] ? 'same' : s.slice(0, 4).includes(st.loose[s[5]]) ? 'prop' : null : s[a] === b ? 'same' : check(st, s, a, b)?.[0] || null;
export const apply = (st, s, [a, b]) => { const n = s.slice(); if (a === 'fold') n[4] = 1 - s[4]; else if (a === 'by') n[5] = b; else n[a] = b; return n; };
export const moves = (st, s) => [...[0, 1, 2, 3].flatMap(i => st.holds.map((_, h) => [i, h])), ...(st.fold ? [['fold']] : []), ...(st.loose ? [['by', 0], ['by', 1]] : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** how far the limbs are from the ledge, in steps of the wall */
export const near = (st, s) => st.goal.reduce((z, g, i) => z + Math.abs(st.holds[g][0] - st.holds[s[i]][0]) + Math.abs(st.holds[g][1] - st.holds[s[i]][1]), 0);
export const won = (st, s) => st.goal.every((g, i) => s[i] === g);
export const key = s => s.join();
export const plain = st => { const { loose, ...o } = st; if (st.show > 2) return o; const { fold, ...q } = o; return q; };
