// The lifts of the float. Rules alone. Platforms side by side, each on its own guide. A free one stands where its guide says for the water of the moment; a locked one stays where it was locked.
// The board: guide: for each platform its height at water 0, 1, 2 and 3; hooks: the heights where it can be locked; w: the water at first; lock: 1 for those locked at first; goal: [height, 1 locked | 0 free] of each. arms: [i, …] platform i has an arm over its right neighbour: neither may reach or pass the height of the other.
// A lock opens only when the water stands so that the platform would float at that very height.
// Second showing, rod: [a, b] one bolt serves these two: to lock one opens the other. Third, mate: a mate holds one platform where it is, hook or no hook; he lets go only when it would float there.
// s = [water, height held or -1 for each, which one the mate holds or -1]. m = ['w', 1 | -1], ['lock', i], or ['by', i], with -1 he goes back to the quay.
const N = st => st.guide.length;
export const fresh = st => [st.w, ...st.guide.map((g, i) => st.lock[i] ? g[st.w] : -1), -1];
export const high = (st, s, i, w = s[0]) => s[i + 1] >= 0 ? s[i + 1] : st.guide[i][w];
/** the arm that a new state would break, or nothing */
const clash = (st, a, b) => { for (const i of st.arms) { const p = high(st, a, i) - high(st, a, i + 1), q = high(st, b, i) - high(st, b, i + 1); if (Math.sign(p) !== Math.sign(q) || !q) return i; } return null; };
export const why = (st, s, [a, b]) => {
  const n = N(st), by = s[n + 1]; if (a === 'w') { const w = s[0] + b; return w < 0 || w > 3 ? 'edge' : clash(st, s, apply(st, s, [a, b])) === null ? null : 'arm'; }
  if (a === 'by') return !st.mate || b === by ? 'same' : b >= 0 && s[b + 1] >= 0 ? 'locked' : by >= 0 && st.guide[by][s[0]] !== s[by + 1] ? 'hold' : null;
  if (b === by) return 'held'; if (s[b + 1] >= 0) return st.guide[b][s[0]] === s[b + 1] ? null : 'float'; if (!st.hooks[b].includes(st.guide[b][s[0]])) return 'hook';
  if (st.rod && st.rod.includes(b)) { const o = st.rod[0] === b ? st.rod[1] : st.rod[0]; if (s[o + 1] >= 0 && o !== by && st.guide[o][s[0]] !== s[o + 1]) return 'rod'; } return null;
};
export const apply = (st, s, [a, b]) => { const n = s.slice(), k = N(st) + 1, by = s[k]; if (a === 'w') n[0] += b; else if (a === 'by') { if (by >= 0) n[by + 1] = -1; if (b >= 0) n[b + 1] = high(st, s, b); n[k] = b; } else if (s[b + 1] >= 0) n[b + 1] = -1; else { n[b + 1] = st.guide[b][s[0]]; if (st.rod && st.rod.includes(b)) { const o = st.rod[0] === b ? st.rod[1] : st.rod[0]; if (o !== by) n[o + 1] = -1; } } return n; };
export const moves = (st, s) => [['w', 1], ['w', -1], ...st.guide.map((_, i) => ['lock', i]), ...(st.mate ? [-1, ...st.guide.keys()].map(i => ['by', i]) : [])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
/** how far every platform is from its ledge, and how many locks are not as they have to be */
export const near = (st, s) => st.goal.reduce((z, [h, l], i) => z + Math.abs(high(st, s, i) - h) + ((s[i + 1] >= 0 ? 1 : 0) === l && s[N(st) + 1] !== i ? 0 : 1), 0);
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { mate, ...o } = st; if (st.show > 2) return o; const { rod, ...q } = o; return q; };
