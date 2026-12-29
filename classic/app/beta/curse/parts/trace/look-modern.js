// The trace of what happened, painted: grooves with prints that slide in them, a row of arms above, and over the arms the track of the finder.
// A tooth of brass on a print pushes up the arm that stands over it, a hook pulls it down, whichever groove it is in. Over every arm is a mark: how it must stand for the finder to pass. Where the arm was torn away, nothing may touch it.
import * as R from './rules.js'; import SAY from './text.js'; import { load, put, back, spark, ring, ways, H } from './pieces.js'; import { clamp, rr } from '../../../../engines/lab/3/kit.js';
const INK = '#3a2414', LIT = '#ffd84d', CREAM = '#fff1d2', S = 33.9, X0 = 29, X = c => X0 + (c + .5) * S, Y = r => 320.5 + r * 60, ARM = 266, MARK = 233, TRACK = 207, CART = 184, FX = f => X0 + f * S - 3;
/** how an arm stands, and how it must stand: a line that rises, that lies, that falls; the torn one a ring that nothing touches */
const mark = (g, need, x, y, r) => { g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (need === 'x') g.arc(x, y, r * .62, 0, 7); else if (need === 'o') { g.moveTo(x - r * .85, y); g.lineTo(x + r * .85, y); } else { const z = need === 'u' ? -1 : 1; g.moveTo(x, y - z * r * .85); g.lineTo(x, y + z * r * .85); g.moveTo(x - r * .65, y + z * r * .2); g.lineTo(x, y + z * r * .85); g.lineTo(x + r * .65, y + z * r * .2); } g.stroke(); };
function scene(g, b, api) {
  const { st, night } = api, n = R.span(st); back(g, b, night); for (let i = 0; i < 12; i++) put(g, 'track', 17 + i * 34.4, TRACK, { night, w: 37 });
  g.fillStyle = night ? 'rgba(8,8,24,.5)' : 'rgba(52,22,4,.6)'; g.strokeStyle = night ? '#76694a' : '#b98d45'; g.lineWidth = 1.8; rr(g, X0 - 4, 243, 381, 47, 8); g.fill(); g.stroke();
  const rows = 1 + Math.max(...st.prints.map(p => p.row)); if (rows < 4) for (let r = rows; r < 4; r++) { g.fillStyle = night ? 'rgba(20,22,44,.5)' : 'rgba(150,88,34,.5)'; g.fillRect(X0, Y(r) - 20, 373, 41); }
  for (let c = 0; c < n; c++) if (st.need[c] !== '.') { g.strokeStyle = night ? 'rgba(222,214,240,.3)' : 'rgba(58,28,8,.62)'; g.lineWidth = 1.8; g.setLineDash([2, 5]); g.beginPath(); g.moveTo(X(c), 290); g.lineTo(X(c), Y(rows - 1) + 20); g.stroke(); g.setLineDash([]); }
}
function make(api) {
  const { snd } = api; let pos = [], fx = 0, mv = null, hold = null, bad = null, glow = null, told = false, tip = null, off = null; const st = () => api.st, N = () => st().prints.length, len = i => st().prints[i].teeth.length;
  const no = (x, y, word) => { bad = { x: clamp(x, 20, 410), y, t: 1 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[word], 2600); api.wake(); };
  /** what a thing means, said when it is touched, with a line round it. A touch where there is nothing says again how it is played */
  const tell = (word, ...pts) => { tip = { pts, t: 1 }; api.say(SAY[word], 4600); api.wake(); };
  const mean = (x, y) => { const c = Math.floor((x - X0) / S), n = st().need[c]; if (y < 218 || y > 292 || !n || n === '.') return tell('help'); tell('is' + n, [X(c), 254, 31, 66]); };
  /** how far a print goes one way, and what stops it */
  const run = (i, z) => { let p = api.s[i], x; while (!(x = R.jam(st(), api.s, i, p + z))) p += z; return { p, x }; };
  const block = (i, { p, x }, z) => { const y = Y(st().prints[i].row); if (x.by < 0) return no(z < 0 ? X0 + 2 : X0 + R.span(st()) * S - 2, y, 'end'); if (st().prints[x.by].row === st().prints[i].row) return no(X0 + (z > 0 ? p + len(i) : p) * S, y, 'row'); no(X(x.c), ARM, 'both'); };
  const done = () => { const { m } = mv; mv = null; const was = api.s; api.commit(R.apply(st(), was, m)); if (m[0] === 'f') { fx = m[1]; if (m[1] < R.span(st())) no(X(m[1]), ARM, 'stuck'); } else pos[m[0]] = m[1]; };
  const send = () => { const f = R.reach(st(), api.s), at = api.s[N()]; glow = null; if (!f || f === at) return no(X(f), ARM, 'stuck'); mv = { m: ['f', f], k: 0, from: fx, by: f - fx, len: .3 + Math.abs(f - fx) * .13 }; snd.cut('creak', { len: .6, vol: .3 }); api.wake(); };
  const at = (x, y) => { if (y > 156 && y < 222 && Math.abs(x - clamp(FX(fx), 26, 404)) < 34) return { cart: 1 }; let b = null; st().prints.forEach((p, i) => { const a = X0 + pos[i] * S; if (Math.abs(y - Y(p.row)) < 28 && x > a - 5 && x < a + len(i) * S + 5) b = { i }; }); return b; };
  return {
    get idle() { return !mv; }, rush() { if (mv) done(); glow = null; },
    way([i, to]) { if (i === 'f') return [[clamp(FX(fx), 26, 404), CART]]; const x = X0 + (pos[i] + len(i) / 2) * S, y = Y(st().prints[i].row), d = (to - api.s[i]) * S; return [[x, y], [x + d / 2, y + 2], [x + d, y]]; },
    sync() { mv = hold = bad = glow = tip = off = null; pos = api.s.slice(0, N()); fx = api.s[N()]; }, down(x, y) { if (mv) return; tip = null; hold = at(x, y); off = hold ? null : [x, y]; told = false; if (hold) { hold.x = x; hold.y = y; } },
    move(x, y) {
      if (!hold || hold.cart) return; const { i } = hold, dx = x - hold.x; if (!hold.go) { if (Math.abs(dx) < 6) return; hold.go = true; glow = null; }
      const want = api.s[i] + dx / S, z = Math.sign(dx) || 1, e = run(i, z), was = pos[i]; pos[i] = z > 0 ? Math.min(want, e.p + .16) : Math.max(want, e.p - .16); if (Math.round(was) !== Math.round(pos[i])) snd.cut('dull', { len: .07, vol: .22, rate: 1.6 }); if (!told && (want - e.p) * z > .5) { told = true; block(i, e, z); }
    },
    up(x, y) { const q = hold, o = off; hold = off = null; if (mv) return; if (o && Math.hypot(x - o[0], y - o[1]) < 14) mean(x, y); if (!q) return; if (q.cart) { if (Math.abs(y - q.y) < 60) send(); return; } if (!q.go) { api.say(SAY.how, 2000); return; } const e = run(q.i, -1), f = run(q.i, 1), to = clamp(Math.round(pos[q.i]), e.p, f.p); if (to !== api.s[q.i]) { const far = api.s[N()]; if (far) api.say(SAY.again, 3200); api.commit(R.apply(st(), api.s, [q.i, to])); snd.cut('hit', { len: .1, vol: .28 }); } },
    tick(dt) {
      let live = !!glow || !!hold?.go; if (mv) { live = true; mv.k = Math.min(1, mv.k + dt / mv.len); const e = mv.k * mv.k * (3 - 2 * mv.k), v = mv.from + mv.by * e; if (mv.m[0] === 'f') fx = v; else pos[mv.m[0]] = v; if (mv.k >= 1) done(); }
      for (let i = 0; i < N(); i++) { if (mv?.m[0] === i || hold?.go && hold.i === i || pos[i] === api.s[i]) continue; pos[i] += (api.s[i] - pos[i]) * Math.min(1, dt * 16); if (Math.abs(pos[i] - api.s[i]) < .006) pos[i] = api.s[i]; live = true; }
      if (mv?.m[0] !== 'f' && fx !== api.s[N()]) { const d = api.s[N()] - fx; fx = Math.abs(d) < .02 ? api.s[N()] : fx + clamp(d, -dt * 26, dt * 26); live = true; } if (tip) { tip.t -= dt * .3; live = true; if (tip.t <= 0) tip = null; } if (bad) { bad.t -= dt * .9; live = true; if (bad.t <= 0) bad = null; } return live;
    },
    async play(m) { const W = t => new Promise(q => setTimeout(q, t)); glow = null; if (m[0] === 'f') send(); else { mv = { m, k: 0, from: pos[m[0]], by: m[1] - pos[m[0]], len: .28 + Math.abs(m[1] - pos[m[0]]) * .08 }; snd.cut('hit', { len: .1, vol: .25 }); api.wake(); } while (mv) await W(16); await W(130); }, glow(m) { glow = m; },
    draw(g, now) {
      const s = st(), night = api.night, o = { night }, live = pos.map((p, i) => clamp(Math.round(p), 0, R.span(s) - len(i)));
      s.prints.forEach((p, i) => { const L = p.teeth.length, x = X0 + (pos[i] + L / 2) * S, y = Y(p.row), up = hold?.go && hold.i === i; put(g, 'print' + L, x, y, { ...o, w: L * S - 1.5, h: 38, shade: up ? 6 : 3 }); g.fillStyle = night ? 'rgba(10,10,28,.3)' : 'rgba(60,24,4,.34)'; g.fillRect(x - L * S / 2 + 2, y - 17, L * S - 5, 34); });
      s.prints.forEach((p, i) => [...p.teeth].forEach((t, j) => { if (t === '.') return; const x = X0 + (pos[i] + j + .5) * S, y = Y(p.row); g.fillStyle = night ? '#1b1a2c' : '#40200c'; g.strokeStyle = night ? '#a89a72' : '#f0c983'; g.lineWidth = 1.4; rr(g, x - 14, y - 16, 28, 33, 7); g.fill(); g.stroke(); put(g, t === 'u' ? 'push' : 'pull', x, y + (t === 'u' ? -1 : 1), { ...o, shade: 1 }); }));
      [...s.need].forEach((n, c) => {
        if (n === '.') return; const x = X(c), now_ = R.stands(s, live, c), good = now_ === (n === 'x' ? 'o' : n);
        if (n === 'x') { put(g, 'torn', x, ARM + 6, { ...o, w: 32, shade: 2 }); } else put(g, now_ === 'u' ? 'up' : now_ === 'd' ? 'down' : 'flat', x + (now_ === 'u' ? 4.5 : 5), ARM + (now_ === 'u' ? -3.5 : 3), { ...o, w: now_ === 'u' ? 36 : now_ === 'd' ? 38 : 39, shade: 2 });
        g.fillStyle = good ? LIT : night ? '#141a2c' : INK; g.strokeStyle = good ? INK : night ? '#9c8f6c' : '#f3dca6'; g.lineWidth = 1.8; rr(g, x - 12, MARK - 11, 24, 22, 7); g.fill(); g.stroke(); g.strokeStyle = good ? INK : CREAM; mark(g, n, x, MARK, 8);
      });
      put(g, 'end', 411, TRACK - 17, { ...o, shade: 2 }); const x = clamp(FX(fx), 22, 396); put(g, 'cart', x, CART, { ...o, shade: 3 });
      if (api.count === 0 && !mv && !hold && !glow && !tip && !api.busy) s.prints.forEach((p, i) => { const z = [-1, 1].filter(z => !R.jam(s, api.s, i, api.s[i] + z)); ways(g, X0 + (pos[i] + len(i) / 2) * S, Y(p.row), 0, len(i) * S / 2 - 1, z); });
      if (glow) { const [i, to] = glow; if (i === 'f') ring(g, x, CART, 52, 46, now); else { const L = len(i), y = Y(s.prints[i].row); ring(g, X0 + (pos[i] + L / 2) * S, y, L * S - 4, 38, now); g.setLineDash([7, 6]); for (const [c, w] of [[INK, 6.5], [LIT, 3.4]]) { g.strokeStyle = c; g.lineWidth = w; rr(g, X0 + to * S + 1, y - 19, L * S - 2, 38, 8); g.stroke(); } g.setLineDash([]); } }
      if (tip) { g.globalAlpha = Math.min(1, tip.t * 4); for (const [x, y, w, h, r] of tip.pts) ring(g, x, y, w, h, now, r); g.globalAlpha = 1; }
      if (bad) spark(g, bad.x, bad.y, bad.t);
    }
  };
}
export default { load, sounds: ['creak', 'dull', 'hit'], color: { day: '#a8692e', night: '#1a1c30' }, top: 0, bottom: H, scene, make };
