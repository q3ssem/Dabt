// The matrices: nine tiles follow hidden rules along the rows; build the missing one with your own hands.
// The rules alone: no drawing, no sound, no words.
import { shuffle, inBox } from '../../engines/math/1.js';
const T = 104, C = [215, 306];
/** do the two full rows hold the same three values, so that the last tile could be read as the one that is missing, against the rule? */
const twoWays = v => { const a = new Set(v.slice(0, 3)); return a.size === 3 && v.slice(3, 6).every(q => a.has(q)) && new Set(v.slice(3, 6)).size === 3 && a.has(v[6]) && a.has(v[7]) && v[6] !== v[7] && (!a.has(v[8]) || v[8] === v[6] || v[8] === v[7]); };
export { T, C };
export default {
  id: 'matrix', mode: 'run', max: 24, run: { rounds: 8 }, sayY: 420,
  create(_, api) {
    const { run, rnd, emit } = api;
    const ATT = { shape: [api.word('shape'), 4], color: [api.word('colour'), 4], count: [api.word('count'), 4], turn: [api.word('turn'), 4], bg: [api.word('ground'), 4], ring: [api.word('frame'), 3] };
    let G, use, mine, phase, pop = {}, btn = { x: 215, y: 806, w: 190, h: 56, t: api.word('fix') }, ok = 0, why = '', dials;
    function next() { const L = run.lv + 1, n = Math.min(5, 2 + (L > 3) + (L > 7) + (L > 13)), pool = L < 3 ? ['shape', 'color', 'count'] : L < 7 ? ['shape', 'color', 'count', 'turn'] : ['shape', 'color', 'count', 'turn', 'bg', 'ring']; use = shuffle(pool, rnd).slice(0, n); if (use.includes('turn') && use.includes('shape') && 0) use = use; do { const base = { shape: rnd() * 3 | 0, color: rnd() * 4 | 0, count: 0, turn: 0, bg: 0, ring: 0 }; const R = {}; for (const a of use) { const m = ATT[a][1], kinds = L < 2 ? ['step', 'row'] : L < 6 ? ['step', 'latin', 'row'] : ['step', 'latin', 'latin', 'back', 'sum']; let k = shuffle(kinds, rnd)[0]; if (k === 'sum' && a !== 'count') k = 'latin'; if (a === use[0] && k === 'row') k = 'latin'; const s = rnd() * m | 0, p = shuffle([...Array(m).keys()], rnd).slice(0, 3), d = rnd() < .5 ? 1 : 2, A = [[1, 1], [2, 1], [1, 2], [1, 3], [2, 2], [3, 1]], q = shuffle(A, rnd).slice(0, 3); R[a] = { k, f: (r, c) => k === 'row' ? p[r] : k === 'step' ? (a === 'count' ? Math.min(3, [0, 0, 1][r] === 0 ? c + (r === 1 ? 1 : 0) : c) : (s + c + r * d) % m) : k === 'back' ? (s + 2 * m - c + r) % m : k === 'sum' ? (c < 2 ? q[r][c] - 1 : q[r][0] + q[r][1] - 1) : p[(c + r * d) % 3] }; } G = Array.from({ length: 9 }, (_, i) => { const v = { ...base }; for (const a of use) v[a] = R[a].f(i / 3 | 0, i % 3); return v; }); } while (use.some(a => twoWays(G.map(v => v[a])))); dials = ['shape', 'color', 'count', 'turn', 'bg', 'ring'].filter(a => use.includes(a)); mine = { ...G[8] }; for (const a of dials) { const m = ATT[a][1]; mine[a] = (G[8][a] + 1 + (rnd() * (m - 1) | 0)) % m; } phase = 'ask'; pop = {}; api.wake(); }
    next();
    const dp = i => { const n = dials.length, w = Math.min(96, 400 / n); return { x: 215 + ((n - 1) / 2 - i) * w, y: 648, w: w - 10, h: 168 }; }, at = i => [C[0] + (1 - i % 3) * T, C[1] + ((i / 3 | 0) - 1) * T];
    const flip = a => { const m = ATT[a][1]; mine[a] = (mine[a] + 1) % m; pop[a] = 1; emit('change', { mine, a }); api.buzz(5); };
    function fix() { ok = dials.every(a => mine[a] === G[8][a]); phase = 'end'; emit('fix'); if (ok) emit('spark', { at }); if (!run.mark(ok)) api.later(ok ? 1300 : 3400, next); }
    return {
      /* what the look may see */
      get G() { return G; }, at, get phase() { return phase; }, get ok() { return ok; }, get mine() { return mine; }, get dials() { return dials; }, dp, get pop() { return pop; }, ATT, btn,
      idle: true,
      down(x, y) { if (inBox(x, y, btn)) { btn.down = 1; return; } if (phase !== 'ask') return; const i = dials.findIndex((_, i) => inBox(x, y, dp(i), 4)); if (i >= 0) flip(dials[i]); },
      up(x, y) { if (btn.down) { btn.down = 0; if (inBox(x, y, btn, 14) && phase === 'ask') fix(); } },
      probe() { if (phase !== 'ask') return null; const i = dials.findIndex(a => mine[a] !== G[8][a]); return i >= 0 ? { tap: [dp(i).x, dp(i).y], rest: 30 } : { tap: [btn.x, btn.y] }; },
      step(dt) { for (const a in pop) pop[a] = Math.max(0, pop[a] - dt * 5); btn.on = phase === 'ask'; }
    };
  }
};
