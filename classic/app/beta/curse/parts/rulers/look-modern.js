// The rulers of the map, painted: a net of points on the table, and on it rulers, each on a holder that slides along its rail. A finger on the holder slides it, a finger on the ruler turns it about its holder.
// A rail has a ring wherever the holder may rest. The tips meet in the hollow with the small sail.
import * as R from './rules.js'; import SAY from './text.js'; import { load, size, put, back, spark, ring, ways, H } from './pieces.js'; import { clamp, wrap } from '../../../../engines/lab/3/kit.js';
const INK = '#3a2414', LIT = '#ffd84d', P = 56, RH = P * Math.sqrt(3) / 2, X = c => 33 + (c % R.W + (c / R.W & 1) / 2) * P, Y = c => 92 + (c / R.W | 0) * RH, SIX = Math.PI / 3, mod = v => (v % 6 + 6) % 6, BASE = 8;
function scene(g, b, api) {
  const { st, night } = api; back(g, b, night); g.strokeStyle = night ? 'rgba(200,196,226,.2)' : 'rgba(58,36,20,.27)'; g.lineWidth = 1.2; g.beginPath(); for (let c = 0; c < R.A; c++) for (const d of [0, 1, 2]) { const n = R.next(c, d); if (n >= 0) { g.moveTo(X(c), Y(c)); g.lineTo(X(n), Y(n)); } } g.stroke();
  g.fillStyle = night ? '#b9b6d2' : INK; for (let c = 0; c < R.A; c++) { g.beginPath(); g.arc(X(c), Y(c), 2.7, 0, 7); g.fill(); }
  for (const r of st.rulers) { const a = r.rail[0], z = r.rail[r.rail.length - 1], L = Math.hypot(X(z) - X(a), Y(z) - Y(a)), t = Math.atan2(Y(z) - Y(a), X(z) - X(a)), [W] = size('rail'), E = 11; g.save(); g.translate((X(a) + X(z)) / 2, (Y(a) + Y(z)) / 2); g.rotate(t); const h = 17, o = { night, h, shade: 2 }; put(g, 'rail', 0, 0, { ...o, cut: [E, W - E * 2], w: L + 1 }); put(g, 'rail', -L / 2 - E / 2, 0, { ...o, cut: [0, E] }); put(g, 'rail', L / 2 + E / 2, 0, { ...o, cut: [W - E, E] }); g.restore(); }
  for (const r of st.rulers) for (const k of r.stops) { const c = r.rail[k]; for (const [q, w] of [[INK, 6], [night ? '#d8c27a' : '#ffe08a', 3]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(X(c), Y(c), 9, 0, 7); g.stroke(); } }
  for (const c of st.pegs) put(g, 'peg', X(c), Y(c), { night, shade: 4 }); put(g, 'hole', X(st.hole), Y(st.hole), { night, shade: 2 });
}
function make(api) {
  const { snd } = api; let K = [], A = [], mv = null, hold = null, bad = null, glow = null, told = false, tip = null, off = null; const st = () => api.st, V = i => [api.s[2 * i], api.s[2 * i + 1]];
  const spot = (i, k = K[i]) => { const r = st().rulers[i].rail, a = clamp(Math.floor(k), 0, r.length - 2), f = k - a; return [X(r[a]) + (X(r[a + 1]) - X(r[a])) * f, Y(r[a]) + (Y(r[a + 1]) - Y(r[a])) * f]; }, point = (i, d, k = K[i], a = A[i]) => { const [x, y] = spot(i, k); return [x + Math.cos(a * SIX) * d, y + Math.sin(a * SIX) * d]; };
  const no = (x, y, word) => { bad = { x: clamp(x, 14, 416), y: clamp(y, 20, H - 20), t: 1 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[word], 2600); api.wake(); };
  /** what a thing means, said when it is touched, with a line round it. A touch where there is nothing says again how it is played */
  const tell = (word, ...pts) => { tip = { pts, t: 1 }; api.say(SAY[word], 4600); api.wake(); };
  const mean = (x, y) => { const on = c => Math.hypot(x - X(c), y - Y(c)) < 24; if (on(st().hole)) return tell('hole', [X(st().hole), Y(st().hole), 46, 46, 25]); const p = st().pegs.find(on); if (p !== undefined) return tell('wood', [X(p), Y(p), 40, 40, 22]); const r = st().rulers.find(r => r.rail.some(on)); if (r) return tell('rail', ...r.stops.map(k => [X(r.rail[k]), Y(r.rail[k]), 20, 20, 12])); tell('help'); };
  const block = (i, x) => { const [u, v] = x.c < 0 ? point(i, st().rulers[i].len * P) : [X(x.c), Y(x.c)]; no(u, v, x.by === 'peg' || x.by === 'edge' ? x.by : 'ruler'); };
  /** one step of a turn, from one way to the next, that way round and no other: null, or what stops it. The rules themselves only tell of both ways round together */
  const step = (i, k, w, v) => {
    const r = st().rulers[i], far = (c, d, n) => { while (n-- && c >= 0) c = R.next(c, d); return c; }, O = new Map(st().pegs.map(c => [c, 'peg'])), L = st().rulers.map((_, j) => j === i ? [] : R.lies(st(), j, ...V(j))); L.forEach((l, j) => l.forEach(c => O.set(c, j)));
    const meet = L.every(l => !l.includes(st().hole) || l[l.length - 1] === st().hole), ends = [far(r.rail[k], w, r.len), far(r.rail[k], v, r.len)], cells = []; for (let a = 0; a <= r.len; a++) for (let b = 0; a + b <= r.len; b++) cells.push(far(far(r.rail[k], w, a), v, b));
    const off = cells.find(c => c < 0); if (off !== undefined) return { c: -1, by: 'edge' }; const c = cells.find(c => O.has(c) && !(c === st().hole && meet && ends.includes(c))); return c === undefined ? null : { c, by: O.get(c) };
  };
  const spin = (i, z) => { const [k, d] = V(i); let n = 0, x = null; while (n < 5 && !(x = step(i, k, mod(d + z * n), mod(d + z * (n + 1))))) n++; return { n, x }; };
  const slide = (i, z) => { const [k] = V(i), n = st().rulers[i].rail.length; let q = k, x = null; while (q + z >= 0 && q + z < n && !(x = R.stopped(st(), api.s, [i, 0, q + z]))) q += z; return { q, x }; };
  const twist = (i, to) => { const a = mod(to - V(i)[1]), b = 6 - a; return spin(i, 1).n >= a && (a <= b || spin(i, -1).n < b) ? a : -b; };
  const go = m => { const i = m[0], was = R.tip(st(), api.s, i); api.commit(R.apply(st(), api.s, m)); if (R.tip(st(), api.s, i) === st().hole && was !== st().hole) snd.seal(); else snd.cut('hit', { len: .1, vol: .28 }); };
  const rush = () => { if (mv) { const { m } = mv; mv = null; go(m); const i = m[0];[K[i], A[i]] = V(i); } glow = null; };
  const at = (x, y) => { let b = null, d = 1e9; st().rulers.forEach((r, i) => { const [u, v] = spot(i), e = Math.hypot(x - u, y - v); if (e < 25 && e - 14 < d) { d = e - 14; b = { i, on: 'slide' }; } const c = Math.cos(A[i] * SIX), s = Math.sin(A[i] * SIX), t = clamp((x - u) * c + (y - v) * s, 0, r.len * P + 6), f = Math.hypot(x - u - t * c, y - v - t * s); if (t > 22 && f < 23 && f < d) { d = f; b = { i, on: 'turn' }; } }); return b; };
  return {
    get idle() { return !mv; }, rush,
    way([i, how, to]) { if (!how) { const a = spot(i, V(i)[0]), b = spot(i, to); return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b]; } const n = twist(i, to), a = V(i)[1], d = st().rulers[i].len * P - 14, o = []; for (let j = 0; j <= Math.abs(n) * 4; j++) o.push(point(i, d, V(i)[0], a + Math.sign(n) * j / 4)); return o; },
    sync() { mv = hold = bad = glow = tip = off = null; st().rulers.forEach((_, i) => { [K[i], A[i]] = V(i); }); },
    down(x, y) { if (mv) return; tip = null; hold = at(x, y); off = hold ? null : [x, y]; told = false; if (hold) { hold.x = hold.px = x; hold.y = hold.py = y; hold.sum = 0; } },
    move(x, y) {
      if (!hold) return; const { i } = hold, [k, d] = V(i); if (!hold.go) { if (Math.hypot(x - hold.x, y - hold.y) < 7) return; hold.go = true; glow = null; }
      if (hold.on === 'slide') {
        const r = st().rulers[i].rail, ux = X(r[1]) - X(r[0]), uy = Y(r[1]) - Y(r[0]), want = k + ((x - hold.x) * ux + (y - hold.y) * uy) / (P * P), z = Math.sign(want - k) || 1, e = slide(i, z), was = K[i]; K[i] = clamp(z > 0 ? Math.min(want, e.q + .13) : Math.max(want, e.q - .13), -.13, r.length - .87); if (Math.round(was) !== Math.round(K[i])) snd.cut('dull', { len: .07, vol: .2, rate: 1.7 }); if (e.x && !told && (want - e.q) * z > .45) { told = true; block(i, e.x); }
      } else {
        const [u, v] = spot(i), a = Math.atan2(y - v, x - u), b = Math.atan2(hold.py - v, hold.px - u); if (Math.hypot(x - u, y - v) < 12) return; hold.sum += wrap(a - b) / SIX; hold.px = x; hold.py = y; const z = Math.sign(hold.sum) || 1, e = spin(i, z), was = A[i]; A[i] = d + z * Math.min(Math.abs(hold.sum), e.n + .14); if (Math.round(was) !== Math.round(A[i])) snd.cut('dull', { len: .07, vol: .2, rate: 1.5 }); if (e.x && !told && Math.abs(hold.sum) > e.n + .42) { told = true; block(i, e.x); }
      }
    },
    up(x, y) {
      const q = hold, o = off; hold = off = null; if (mv) return; if (o && Math.hypot(x - o[0], y - o[1]) < 14) mean(x, y); if (!q) return; const { i } = q, [k, d] = V(i); if (!q.go) { api.say(SAY.how, 2200); return; }
      if (q.on === 'slide') { const S = st().rulers[i].stops.filter(j => j === k || !R.stopped(st(), api.s, [i, 0, j])).sort((a, b) => Math.abs(a - K[i]) - Math.abs(b - K[i])); if (S[0] !== k) go([i, 0, S[0]]); else if (Math.abs(K[i] - k) > .6 && !told) no(...spot(i), 'stop'); return; }
      const n = Math.round(A[i] - d), to = mod(d + n); if (to !== d) { const left = A[i] - (d + n); go([i, 1, to]); A[i] = to + left; } else A[i] -= Math.round((A[i] - d) / 6) * 6;
    },
    tick(dt) {
      let live = !!glow || !!hold?.go; if (mv) { live = true; mv.k = Math.min(1, mv.k + dt / mv.len); const e = mv.k * mv.k * (3 - 2 * mv.k), [i, how] = mv.m; (how ? A : K)[i] = mv.from + mv.by * e; if (mv.k >= 1) rush(); }
      st().rulers.forEach((_, i) => { if (mv?.m[0] === i || hold?.go && hold.i === i) return; [K, A].forEach((Q, h) => { const to = V(i)[h]; if (Q[i] === to) return; Q[i] += (to - Q[i]) * Math.min(1, dt * 15); if (Math.abs(Q[i] - to) < .005) Q[i] = to; live = true; }); }); if (tip) { tip.t -= dt * .3; live = true; if (tip.t <= 0) tip = null; } if (bad) { bad.t -= dt * .9; live = true; if (bad.t <= 0) bad = null; } return live;
    },
    async play(m) { const W = t => new Promise(q => setTimeout(q, t)), [i, how, to] = m, by = how ? twist(i, to) : to - V(i)[0]; glow = null; mv = { m, k: 0, from: V(i)[how], by, len: .34 + Math.abs(by) * .16 }; snd.cut('creak', { len: .3, vol: .25 }); api.wake(); while (mv) await W(16); await W(140); }, glow(m) { glow = m; },
    draw(g, now) {
      const s = st(), night = api.night, h = s.hole, met = s.rulers.filter((_, i) => R.tip(s, api.s, i) === h).length; if (met && !hold?.go) { g.fillStyle = `rgba(255,226,110,${.2 + met * .16})`; g.beginPath(); g.arc(X(h), Y(h), 15, 0, 7); g.fill(); }
      const order = s.rulers.map((_, i) => i).sort((a, b) => (a === hold?.i || a === mv?.m[0]) - (b === hold?.i || b === mv?.m[0]));
      for (const i of order) { const r = s.rulers[i], nm = 'len' + r.len, [, v] = size(nm), [x, y] = spot(i), up = hold?.i === i && hold.go || mv?.m[0] === i; const L = r.len * P + BASE, c = (r.len * P - BASE) / 2; put(g, nm, x + Math.cos(A[i] * SIX) * c, y + Math.sin(A[i] * SIX) * c, { night, w: L, h: v, r: A[i] * SIX, shade: up ? 7 : 4 }); }
      s.rulers.forEach((_, i) => { const [x, y] = spot(i); put(g, 'hub', x, y, { night, shade: 3 }); });
      put(g, 'flag', X(h) + 23, Y(h) - 27, { night, shade: 2 });
      if (api.count === 0 && !mv && !hold && !glow && !tip && !api.busy) s.rulers.forEach((r, i) => { const [k] = V(i), a = r.rail[0], z = r.rail[1]; ways(g, ...spot(i), Math.atan2(Y(z) - Y(a), X(z) - X(a)), 17, [-1, 1].filter(z => z < 0 ? k > 0 : k < r.rail.length - 1)); ways(g, ...point(i, r.len * P - 26), A[i] * SIX + Math.PI / 2, 10); });
      if (glow) { const [i, how, to] = glow, [x, y] = spot(i); if (how) { const [u, v] = point(i, s.rulers[i].len * P, V(i)[0], to); g.setLineDash([7, 7]); for (const [c, l] of [[INK, 7], [LIT, 3.6]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); } g.setLineDash([]); ring(g, u, v, 20, 20, now, 12); ring(g, ...point(i, s.rulers[i].len * P / 2), 34, 34, now, 19); } else { ring(g, x, y, 42, 42, now, 23); const [u, v] = spot(i, to); ring(g, u, v, 26, 26, now, 15); } }
      if (tip) { g.globalAlpha = Math.min(1, tip.t * 4); for (const [x, y, w, h, r] of tip.pts) ring(g, x, y, w, h, now, r); g.globalAlpha = 1; }
      if (bad) spark(g, bad.x, bad.y, bad.t);
    }
  };
}
export default { load, sounds: ['creak', 'dull', 'hit'], color: { day: '#a8692e', night: '#1a1c30' }, top: 0, bottom: H, scene, make };
