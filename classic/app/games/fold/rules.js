// Paper folding: the sheet is folded, a hole is punched through; where are the holes when it opens?
// The rules alone: no drawing, no sound, no words.
import { shuffle, inBox } from '../../engines/math/1.js';
const B = [215, 600, 56], EPS = 1e-6, area = p => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0)) / 2;
const inside = (p, x, y, m) => { let s = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length], l = Math.hypot(c - a, d - b) || 1, k = ((c - a) * (y - b) - (d - b) * (x - a)) / l; if (Math.abs(k) < m) return false; if (!s) s = Math.sign(k); else if (Math.sign(k) !== s) return false; } return true; };
const cut = (p, n, c, side) => { const o = [], f = ([x, y]) => (x * n[0] + y * n[1] - c) * side; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], fa = f(a), fb = f(b); if (fa >= -EPS) o.push(a); if (fa > EPS && fb < -EPS || fa < -EPS && fb > EPS) { const t = fa / (fa - fb); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
const mir = ([x, y], n, c, k = 2) => { const d = x * n[0] + y * n[1] - c; return [x - k * d * n[0], y - k * d * n[1]]; }, Q = Math.SQRT1_2;
const PLACES = [-1.5, -.5, .5, 1.5].flatMap(x => [-1.5, -.5, .5, 1.5].map(y => [x, y])); // each of them is followed through the folds: a punch on a crease goes through the paper as well
export { B, mir };
export default {
  id: 'fold', mode: 'run', max: 22, run: { rounds: 8 }, sayY: 372,
  create(_, api) {
    const { run, rnd, emit } = api;
    let F, layersAt, holes, want, pk, phase, t, i, btn = { x: 215, y: 790, w: 180, h: 54, t: api.word('open') }, good, play = 0;
    const base = () => [{ p: [[-2, -2], [2, -2], [2, 2], [-2, 2]], inv: [], up: 1 }];
    const fold = (L, f) => { const stay = [], mv = []; for (const l of L) { const a = cut(l.p, f.n, f.c, -1), b = cut(l.p, f.n, f.c, 1); if (a.length > 2 && area(a) > .01) stay.push({ ...l, p: a }); if (b.length > 2 && area(b) > .01) mv.push({ ...l, p: b, mv: 1 }); } return { stay, mv, done: [...stay, ...mv.slice().reverse().map(l => ({ p: l.p.map(q => mir(q, f.n, f.c)), inv: [f, ...l.inv], up: 1 - l.up }))] }; };
    function next() { const L = run.lv, nf = Math.min(4, 1 + (L > 1) + (L > 5) + (L > 11)), nh = Math.min(3, 1 + (L > 3) + (L > 8)), diag = L > 2; for (let g = 0; ; g++) { const few = g < 600 ? nh : 1; /* never stop with a sheet and holes that do not belong together */ F = []; let S = base(); layersAt = [S]; for (let k = 0; k < nf; k++) { const T = S.reduce((a, l) => a + area(l.p), 0), opts = []; for (const [n, cs] of [[[1, 0], [-1, 0, 1]], [[-1, 0], [-1, 0, 1]], [[0, 1], [-1, 0, 1]], [[0, -1], [-1, 0, 1]], ...(diag ? [[[Q, Q], [0, -1, 1, 2, -2]], [[-Q, Q], [0, -1, 1, 2, -2]], [[Q, -Q], [0, -1, 1, 2, -2]], [[-Q, -Q], [0, 1, -1, 2, -2]]] : [])]) for (const c of cs) { const f = { n, c: n[0] && n[1] ? c * Q : c }, r = fold(S, f), m = r.mv.reduce((a, l) => a + area(l.p), 0); if (m > T * .2 && m < T * .56) opts.push(f); } if (!opts.length) break; const d = opts.filter(f => f.n[0] && f.n[1]), f = d.length && rnd() < .5 ? shuffle(d, rnd)[0] : shuffle(opts, rnd)[0]; F.push(f); S = fold(S, f).done; layersAt.push(S); } if (F.length < nf) continue; const pts = []; for (const x of [-1.5, -.5, .5, 1.5]) for (const y of [-1.5, -.5, .5, 1.5]) { const H = S.filter(l => inside(l.p, x, y, .3)); if (H.length && S.every(l => !area(l.p) || inside(l.p, x, y, .3) || !inside(l.p, x, y, 0))) pts.push([x, y, H.length]); } const good = pts.filter(p => p[2] > 1); if (good.length < few) continue; holes = shuffle(good, rnd).slice(0, few); want = new Set(PLACES.filter(q => { const p = F.reduce((p, f) => p[0] * f.n[0] + p[1] * f.n[1] - f.c > EPS ? mir(p, f.n, f.c) : p, q); return holes.some(h => Math.hypot(h[0] - p[0], h[1] - p[1]) < .01); }).map(q => q.join())); if (want.size < 2 || want.size > 12) continue; break; } pk = new Set(); phase = 'show'; t = -.5; i = 0; play = 0; api.wake(); }
    next();
    const total = () => F.length * 1.05 + .5 + holes.length * .3, at = k => { const [x, y] = k.split(',').map(Number); return [B[0] + x * B[2], B[1] + y * B[2]]; };
    function open() { phase = 'open'; t = 0; good = pk.size === want.size && [...pk].every(k => want.has(k)); emit('unfold'); api.later(F.length * 420 + 300, () => { phase = 'end'; if (good) for (const k of want) emit('spark', { at, k }); if (!run.mark(good)) api.later(good ? 1300 : 3000, next); }); }
    let lastK = -1, lastH = 0;
    return {
      /* what the look may see */
      get phase() { return phase; }, get play() { return play; }, get t() { return t; }, get F() { return F; }, fold, get layersAt() { return layersAt; }, get pk() { return pk; }, get want() { return want; }, at, btn, get holes() { return holes; },
      idle: true,
      down(x, y) { if (inBox(x, y, btn)) { btn.down = 1; return; } if (phase === 'ask') { const a = Math.floor((x - B[0]) / B[2] + 2) - 1.5, b = Math.floor((y - B[1]) / B[2] + 2) - 1.5; if (Math.abs(a) < 2 && Math.abs(b) < 2) { const k = a + ',' + b; pk.has(k) ? pk.delete(k) : pk.add(k); emit('tap'); api.buzz(5); return; } } if (y < 440 && y > 126 && phase === 'ask') { play = 1; t = -.2; lastK = -1; lastH = 0; } },
      up(x, y) { if (btn.down) { btn.down = 0; if (inBox(x, y, btn, 14) && phase === 'ask' && pk.size) open(); } },
      probe() { if (phase !== 'ask') return null; const k = [...want].find(k => !pk.has(k)); return k ? { tap: at(k), rest: 30 } : { tap: [btn.x, btn.y] }; },
      step(dt) { if (!api.paused) t += dt; const T = phase === 'show' || play ? t : phase === 'open' || phase === 'end' ? 99 : 99; if (phase === 'show' || play) { const k = Math.floor(T / 1.05); if (T > 0 && k !== lastK && k < F.length) { lastK = k; emit('crease'); } const h = holes.filter((_, j) => T - F.length * 1.05 - .35 - j * .3 > .2).length; if (h > lastH) { lastH = h; emit('punch'); } if (T > total() + .4) { if (phase === 'show') { phase = 'ask'; api.hud(''); } play = 0; lastK = -1; lastH = 0; } } btn.on = phase === 'ask' && pk.size > 0; }
    };
  }
};
