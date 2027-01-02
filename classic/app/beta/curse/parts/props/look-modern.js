// The props in turn: the frame from the front, its beams and the poles under them, and the rack of the poles below. A beam is dragged to one of its berths, a pole to the end that it has to bear.
// Where things stand, so that they can be moved to the place later:
const X = x => 47 + x * 56, Y = l => 424 - l * 110, GROUND = 438, RACK = [[52, 510], [142, 510], [232, 510]], MATE = 372, H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const N = st => st.beams.length, P = st => st.poles.length, fork = st => RACK[P(st)], mid = (st, i, k) => { const b = st.beams[i], [l, x] = b[1][k]; return [X(x + b[0] / 2), Y(l)]; }, wide = (st, i) => st.beams[i][0] * 56 + 30;
/** the top of a pole under an end, and its foot */
const stands = (st, s, e) => { const [l, x] = R.end(st, s, e), [, d] = R.lands(st, s, e); return [X(x), Y(l) + 12, l - d < 0 ? GROUND : Y(l - d) - 12]; }, man = (st, s) => { const k = s.at(-1); if (k < 0) return [MATE, 548]; const [x, y] = mid(st, st.hands[k], s[st.hands[k]]); return [x, y + 62]; };
function pose(st, s) {
  const p = {}, n = N(st); st.beams.forEach((_, i) => { [p[`b${i}.x`], p[`b${i}.y`]] = mid(st, i, s[i]); }); st.poles.forEach((_, i) => { const e = s[n + i]; if (e < 0) { [p[`p${i}.x`], p[`p${i}.y`]] = RACK[i]; p[`p${i}h`] = 0; } else { const [x, y, z] = stands(st, s, e); p[`p${i}.x`] = x; p[`p${i}.y`] = y + 22; p[`p${i}h`] = z - y; } });
  if (st.fork) { const e = s.at(-2); if (e < 0) { [p['f.x'], p['f.y']] = fork(st); p.fh = 0; } else { const [x, y, z] = stands(st, s, e); p['f.x'] = x + 28; p['f.y'] = y + 22; p.fh = z - y; } } if (st.hands) [p['m.x'], p['m.y']] = man(st, s); return p;
}
function handles(st, s) {
  const n = N(st), p = pose(st, s), ends = [...Array(2 * n).keys()].map(e => [e, ...R.end(st, s, e)]); return [...st.beams.map((b, i) => ({ id: 'b' + i, x: p[`b${i}.x`], y: p[`b${i}.y`], w: wide(st, i), h: 30, free: true, r: 0, d: wide(st, i) / 2 - 12, say: 'beam', mark: b[1].length > 1, to: b[1].map((_, k) => k).filter(k => k !== s[i]).map(k => { const [x, y] = mid(st, i, k); return { m: [0, i, k], x, y, w: wide(st, i), h: 28, r: 46 }; }) })),
    ...st.poles.map((_, i) => { const e = s[n + i]; return { id: 'p' + i, x: p[`p${i}.x`], y: p[`p${i}.y`], w: e < 0 ? 76 : 40, h: 56, free: true, r: -Math.PI / 2, d: 22, say: 'poles', to: [...(e < 0 ? [] : [{ m: [1, i, -1], x: RACK[i][0], y: RACK[i][1], w: 76, h: 60 }]), ...ends.filter(q => q[0] !== e).map(([q, l, x]) => ({ m: [1, i, q], x: X(x), y: Y(l) + 34, w: 30, h: 36, r: 40 }))] }; }),
    ...(st.fork ? [{ id: 'f', x: p['f.x'], y: p['f.y'], w: 76, h: 56, free: true, r: -Math.PI / 2, d: 22, say: 'forked', to: [...(s.at(-2) < 0 ? [] : [{ m: [2, -1], x: fork(st)[0], y: fork(st)[1], w: 76, h: 60 }]), ...ends.filter(q => q[0] !== s.at(-2)).map(([q, l, x]) => ({ m: [2, q], x: X(x) + 28, y: Y(l) + 34, w: 74, h: 34, r: 34 }))] }] : []),
    ...(st.hands ? [{ id: 'm', x: p['m.x'], y: p['m.y'] - 22, w: 42, h: 56, free: true, r: -Math.PI / 2, d: 32, say: 'mate', to: [-1, 0, 1].filter(k => k !== s.at(-1)).map(k => { const [x, y] = man(st, [...s.slice(0, -1), k]); return { m: ['by', k], x, y: y - 22, w: 44, h: 56, r: 60 }; }) }] : [])];
}
const tells = st => [...st.hooks.map(([l, x]) => [X(x), Y(l) + 14, 30, 30, 'hook']), ...st.beams.flatMap((b, i) => b[1].map((_, k) => [...mid(st, i, k), wide(st, i), 28, 'berth'])), [(X(st.way[0]) + X(st.way[1])) / 2, (Y(st.way[2]) + GROUND) / 2, X(st.way[1]) - X(st.way[0]), GROUND - Y(st.way[2]) + 30, 'way']];
/** for every end of a beam what bears it after this: [x, from, to, whether it holds] */
function weights(st, q) {
  const ok = R.safe(st, q), n = N(st), g = R.beside(st, q, q.at(-2)), o = []; st.beams.forEach((_, i) => { for (const e of [2 * i, 2 * i + 1]) { const [l, x] = R.end(st, q, e); if (!l || st.hands && q.at(-1) >= 0 && st.hands[q.at(-1)] === i) continue; if (st.hooks.some(h => h[0] === l && h[1] === x)) { o.push([X(x), Y(l), Y(l) + 16, true]); continue; }
    const [j, d] = R.lands(st, q, e), firm = j < 0 || !!(ok >> j & 1), pole = e === q.at(-2) || g >= 0 && e === g || st.poles.some(([k], r) => q[n + r] === e && d <= k), on = d === 1 && j >= 0 || pole; o.push([X(x), Y(l), on ? l - d < 0 ? GROUND : Y(l - d) - 12 : Y(l) + 40, on && firm]); } }); return o;
}
function draw(g, { st, s, p, c, hold, aim }) {
  const n = N(st), bad = R.inWay(st, s); A.wall(g, X(0) - 34, Y(3) - 34, X(6) + 34, GROUND, c); A.way(g, X(st.way[0]), X(st.way[1]), Y(st.way[2]) - 24, GROUND, !bad.length, c); for (const [l, x] of st.hooks) A.hook(g, X(x), Y(l) + 11, c); st.beams.forEach((b, i) => b[1].forEach((_, k) => { if (k !== s[i]) A.berth(g, ...mid(st, i, k), wide(st, i), c); })); A.ground(g, GROUND, c);
  st.poles.forEach(([k], i) => A.rack(g, ...RACK[i], c)); if (st.fork) A.rack(g, ...fork(st), c); st.poles.forEach(([k], i) => A.pole(g, p[`p${i}.x`], p[`p${i}.y`], hold === 'p' + i ? 0 : p[`p${i}h`], k, c)); if (st.fork) A.fork(g, p['f.x'], p['f.y'], hold === 'f' ? 0 : p.fh, c);
  if (st.hands) { if (s.at(-1) >= 0 && hold !== 'm') A.ladder(g, p['m.x'], p['m.y'], GROUND, c); A.friend(g, p['m.x'], p['m.y'], c, s.at(-1) >= 0); } const L = st.beams.map((_, i) => i).sort((a, b) => (hold === 'b' + a) - (hold === 'b' + b)); for (const i of L) A.beam(g, p[`b${i}.x`], p[`b${i}.y`], wide(st, i), i, c, { way: bad.includes(i), hand: st.hands?.includes(i) });
  const ends = {}; st.beams.forEach((b, i) => b[1].forEach((_, k) => { if (k === s[i]) return; const [x, y] = mid(st, i, k), u = x - wide(st, i) / 2 + 9, q = Math.round(u) + '/' + y, o = ends[q] = (ends[q] ?? -1) + 1; A.name(g, u + o * 18, y - 12, i, c); }));
  // what will still be borne, before the finger lets go: with the thing where it would lie now, or taken away while it is over nothing
  if (hold) { const k = +hold.slice(1), m = aim || (hold[0] === 'p' ? [1, k, -1] : hold === 'f' ? [2, -1] : hold === 'm' ? ['by', -1] : null), q = m ? R.apply(st, s, m) : s; for (const w of weights(st, q)) A.load(g, ...w, c); }
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a]) => a === 0 ? 'creak' : 'hit' });
