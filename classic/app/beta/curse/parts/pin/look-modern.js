// The captive pin, painted: three bores, and in each a pin with its teeth. A finger along the bore slides the pin, a finger across it turns the pin a quarter for every step.
// A tooth wears the mark of the side it points to, and a wall that of the side it stands on: the same mark on both means that they meet.
// The four faces have four marks: an arrow up, a point for what comes towards us, an arrow down, a cross for what goes away. The foot of a pin wears the mark of its face; a wall wears the mark of the side it stands on.
// A tongue hangs over a bore, and the anchor with its sign lies under the bore of the pin that lifts it, with the mark of the face that is wanted there.
import * as R from './rules.js'; import SAY from './text.js'; import { load, put, back, spark, ring, ways, H } from './pieces.js'; import { clamp, rr } from '../../../../engines/lab/3/kit.js'; import { mate, badge as token, disc, mid as box, pal, folds } from './hand.js';
const INK = '#3a2414', CREAM = '#fff1d2', LIT = '#ffd84d', X0 = 51, S = 66.4, Y = [138.5, 281.5, 423], TURN = 40, X = p => X0 + (p + .5) * S, EDGE = k => X0 + k * S, FACE = [['up', .703], ['near', .454], ['down', .295], ['far', .59]], mod = v => (v % 4 + 4) % 4;
const PIVOT = i => Y[i] - 53, ANCHOR = i => Y[i] + 54, MX = i => 130 + i * 170, MY = H + 58;
const plate = (g, x, y, w, h, night, on) => { g.fillStyle = on ? LIT : night ? '#141a2c' : INK; g.strokeStyle = on ? INK : night ? '#9c8f6c' : '#f3dca6'; g.lineWidth = 1.8; rr(g, x - w / 2, y - h / 2, w, h, Math.min(w, h) / 2); g.fill(); g.stroke(); };
/** the four signs of the tongues, unlike the four marks of the faces: a triangle, a moon, a square, an hourglass */
const sign = (g, i, x, y, r) => { g.beginPath(); if (i === 0) { g.moveTo(x, y - r); g.lineTo(x + r, y + r * .8); g.lineTo(x - r, y + r * .8); } else if (i === 1) { g.arc(x, y, r, .9, 5.4); g.arc(x + r * .5, y, r * .72, 5.1, 1.2, true); } else if (i === 2) g.rect(x - r * .84, y - r * .84, r * 1.68, r * 1.68); else { g.moveTo(x - r * .85, y - r); g.lineTo(x + r * .85, y - r); g.lineTo(x - r * .85, y + r); g.lineTo(x + r * .85, y + r); } g.closePath(); g.fill(); };
/** the mark of a face */
const mark = (g, f, x, y, r) => { g.save(); g.translate(x, y); g.lineWidth = r * .5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (f % 2 === 0) { const z = f ? 1 : -1; g.moveTo(0, -z * r); g.lineTo(0, z * r); g.moveTo(-r * .75, z * r * .2); g.lineTo(0, z * r); g.lineTo(r * .75, z * r * .2); g.stroke(); } else if (f === 1) { g.arc(0, 0, r * .55, 0, 7); g.fill(); } else { const k = r * .72; g.moveTo(-k, -k); g.lineTo(k, k); g.moveTo(k, -k); g.lineTo(-k, k); g.stroke(); } g.restore(); };
const badge = (g, f, x, y, r, night, on) => { plate(g, x, y, r * 2, r * 2, night, on); g.fillStyle = g.strokeStyle = on ? INK : CREAM; mark(g, f, x, y, r * .62); };
const star = (g, x, y, r, fill) => { g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .42 : r; g.lineTo(x + Math.sin(q) * k, y - Math.cos(q) * k); } g.closePath(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = fill; g.fill(); };
const wall = (g, f, x, y, night) => { if (f === 0) put(g, 'wall', x, y - 17, { night, fy: -1, shade: 2 }); else if (f === 2) put(g, 'wall', x, y + 17, { night, shade: 2 }); else put(g, 'wall', x, y + (f === 1 ? 5 : 0), { night, w: 46, h: f === 1 ? 36 : 54, shade: f === 1 ? 4 : 0 }); badge(g, f, x, y + (f === 0 ? -22 : f === 1 ? 14 : 22), 7.5, night); };
/** cut into the metal at the head of a pin: an arrow that goes round it, up and down */
const round = (g, x, y, night) => { g.lineCap = g.lineJoin = 'round'; for (const [k, w] of [[INK, 6.4], [night ? '#ffe7b0' : CREAM, 2.8]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, 9, 21, 0, -1.25, 1.25); g.stroke(); for (const z of [-1, 1]) { const u = x + 2.8, v = y + z * 20; g.beginPath(); g.moveTo(u + 8, v + z * 1); g.lineTo(u - 2, v); g.lineTo(u + 3, v - z * 9); g.stroke(); } } };
function scene(g, b, api) {
  const { st, night } = api; back(g, b, night);
  st.pins.forEach((p, i) => {
    const x = EDGE(st.D), w = 383 - x, q = g.createLinearGradient(x, 0, 383, 0); q.addColorStop(0, night ? 'rgba(120,150,220,.12)' : 'rgba(255,236,170,.2)'); q.addColorStop(1, night ? 'rgba(150,180,240,.4)' : 'rgba(255,240,190,.75)'); g.fillStyle = q; g.fillRect(x, Y[i] - 30, w, 60); if (!i) star(g, X(st.D) + 4, Y[i] - 47, 12, night ? '#d8c27a' : '#ffe9a3');
    g.strokeStyle = night ? 'rgba(255,236,190,.2)' : 'rgba(255,236,190,.34)'; g.lineWidth = 1.6; g.setLineDash([3, 5]); g.beginPath(); for (let k = 1; k <= st.D; k++) { g.moveTo(EDGE(k), Y[i] - 28); g.lineTo(EDGE(k), Y[i] + 28); } g.stroke(); g.setLineDash([]);
  });
}
/** the glass grows downward only when a mate has to stand there */
let more = 0;
function make(api) {
  more = api.st.watch ? 72 : 0;
  const { snd } = api; let D = [], F = [], mv = null, hold = null, bad = null, glow = null, told = false, lift = [], tip = null, off = null, mx = 0; const st = () => api.st, at = i => [api.s[2 * i], api.s[2 * i + 1]];
  const no = (x, y, word) => { bad = { x, y, t: 1 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[word], 2800); api.wake(); };
  /** what a thing means, said when it is touched, with a line round it. A touch where there is nothing says again how it is played */
  const tell = (word, ...pts) => { tip = { pts, t: 1 }; api.say(SAY[word], 4600); api.wake(); };
  /** an anchor or a tongue, touched outside the bores: the two that belong together are shown */
  const mean = (x, y) => { const L = st().loop; if (L && (Math.hypot(x - 23, y - Y[L[2]] + 24) < 26 || Math.hypot(x - X(L[1]) + 22, y - Y[L[0]] + 42) < 22)) return tell('ring', [23, Y[L[2]] - 24, 30, 30], [X(L[1]) - 22, Y[L[0]], 30, 76]); const t = st().ties.findIndex(([i, d, , j, k]) => Math.abs(x - X(d) + 9) < 32 && Math.abs(y - ANCHOR(i)) < 24 || Math.hypot(x - EDGE(k), y - PIVOT(j)) < 22); if (t < 0) return tell('play'); const [i, d, , j, k] = st().ties[t]; tell('tie', [X(d) - 9, ANCHOR(i), 50, 26, 14], [EDGE(k), PIVOT(j), 24, 24, 13]); };
  /** the emptiest place along a pin, away from teeth, walls, tongues and both ends */
  const free4 = i => { const p = st().pins[i], a = X(D[i]), z = Math.min(a + 150, 378), full = [a - 22, a + 166, ...p.teeth.map(([o]) => a + o * S), ...p.walls.map(([q]) => X(q)), ...st().ties.filter(t => t[3] === i).map(t => EDGE(t[4]))]; let b = a, d = -1; for (let x = a + 20; x <= z; x += 3) { const e = Math.min(...full.map(v => Math.abs(v - x))); if (e > d) { d = e; b = x; } } return b; };
  const free = t => { if (R.kept(st(), api.s) === t) return true; const [i, d, f] = st().ties[t]; return api.s[2 * i] === d && api.s[2 * i + 1] === f; };
  /** the tooth that meets a wall with the foot at d and the face f */
  const meets = (i, d, f) => { const p = st().pins[i]; for (const [o, t] of p.teeth) if (d + o < st().D && p.walls.some(([q, w]) => q === d + o && w === mod(f + t))) return d + o; return d; };
  /** how far a slide may go one way, and what stops it */
  const run = (i, z) => { const [d, f] = at(i); let to = d; while (!R.why(st(), api.s, [i, 0, to + z])) to += z; const w = R.why(st(), api.s, [i, 0, to + z]), k = Math.max(to, to + z); return { to, w, x: w === 'tongue' ? EDGE(k) : w === 'tooth' ? X(meets(i, to + z, f)) - z * 14 : z < 0 ? X0 + 4 : EDGE(st().D) }; };
  const tied = i => R.why(st(), api.s, [i, 1, mod(api.s[2 * i + 1] + 1)]) === 'loop', spin = (i, z) => { if (tied(i)) return { n: 0, x: 23 }; const [d, f] = at(i); let n = 0; while (n < 3 && R.fits(st(), i, d, mod(f + z * (n + 1)))) n++; return { n, x: X(meets(i, d, mod(f + z * (n + 1)))) }; };
  const seal = was => st().ties.forEach((_, t) => { if (free(t) && !was[t]) snd.cut('hit', { len: .2, vol: .45, rate: .7 }); });
  const go = (i, how, to) => { const was = st().ties.map((_, t) => free(t)); api.commit(R.apply(st(), api.s, [i, how, to])); seal(was); };
  const rush = () => { if (mv) { const { m } = mv; mv = null; D[m[0]] = m[1] ? api.s[2 * m[0]] : m[2]; go(...m); if (m[1]) F[m[0]] = api.s[2 * m[0] + 1]; } glow = null; };
  const row = y => { let b = -1; Y.forEach((v, i) => { if (Math.abs(y - v) < 46) b = i; }); return b; };
  const twist = (i, to) => { const f = api.s[2 * i + 1], a = mod(to - f), up = 4 - a; return spin(i, 1).n >= a && (a <= up || spin(i, -1).n < up) ? a : -up; };
  return {
    get idle() { return !mv; }, rush,
    way([i, how, to]) { if (i === 'by') return [[MX(how), MY - 24]]; const x = clamp(X(D[i]) + 40, 60, 360), y = Y[i]; if (!how) { const d = (to - api.s[2 * i]) * S, x0 = clamp(X(D[i]), 60, 370); return [[x0, y], [x0 + d / 2, y + 2], [x0 + d, y]]; } const n = twist(i, to), y0 = clamp(y - n * TURN / 2, y - 40, y + 40); return [[x, y0], [x + 1, y0 + n * TURN / 2], [x, y0 + n * TURN]]; },
    sync() { mv = hold = bad = glow = tip = off = null; st().pins.forEach((_, i) => { [D[i], F[i]] = at(i); }); lift = st().ties.map((_, t) => free(t) ? 1 : 0); mx = MX(api.s[api.s.length - 1]); },
    down(x, y) { if (mv) return; tip = null; if (st().watch && y > H) { const b = [0, 1].find(b => Math.abs(x - MX(b)) < 60); hold = null; off = null; if (b === undefined) return; glow = null; if (R.why(st(), api.s, ['by', b])) return tell('mate', [MX(b), MY - 24, 46, 60]); const was = st().ties.map((_, t) => free(t)); api.commit(R.apply(st(), api.s, ['by', b])); seal(was); return; } const i = row(y); hold = i < 0 ? null : { i, x, y }; off = hold ? null : [x, y]; told = false; },
    move(x, y) {
      if (!hold) return; const { i } = hold, dx = x - hold.x, dy = y - hold.y; if (!hold.on) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return; hold.on = Math.abs(dx) >= Math.abs(dy) ? 'slide' : 'turn'; glow = null; }
      if (hold.on === 'slide') { const want = api.s[2 * i] + dx / S, z = Math.sign(dx) || 1, e = run(i, z), was = D[i]; D[i] = z > 0 ? Math.min(want, e.to + .14) : Math.max(want, e.to - .14); if (Math.round(was) !== Math.round(D[i])) snd.cut('dull', { len: .07, vol: .2, rate: 1.7 }); if (!told && (want - e.to) * z > .42) { told = true; no(e.x, Y[i], e.w); } }
      else { const f = api.s[2 * i + 1], want = dy / TURN, z = Math.sign(dy) || 1, e = spin(i, z), was = F[i]; F[i] = f + z * Math.min(Math.abs(want), e.n + (e.n < 3 ? .2 : 0)); if (Math.round(was) !== Math.round(F[i])) snd.cut('hit', { len: .06, vol: .2, rate: 1.8 }); if (!told && Math.abs(want) > e.n + .5 && e.n < 3) { told = true; no(e.x, Y[i] - (tied(i) ? 24 : 0), tied(i) ? 'loop' : 'tooth'); } }
    },
    up(x, y) {
      const q = hold, o = off; hold = off = null; if (mv) return; if (o && Math.hypot(x - o[0], y - o[1]) < 14) mean(x, y); if (!q) return; const { i } = q, [d, f] = at(i);
      if (!q.on) { glow = null; const e = spin(i, 1); if (!e.n) { F[i] = f + .25; return no(e.x, Y[i] - (tied(i) ? 24 : 0), tied(i) ? 'loop' : 'tooth'); } F[i] = f - .001; const was = st().ties.map((_, t) => free(t)); api.commit(R.apply(st(), api.s, [i, 1, mod(f + 1)]), 'turn' + i); F[i] = api.s[2 * i + 1] - 1; seal(was); snd.cut('hit', { len: .08, vol: .25, rate: 1.5 }); return; }
      if (q.on === 'slide') { const to = Math.round(D[i]); if (to !== d && !R.why(st(), api.s, [i, 0, to])) go(i, 0, to); } else { const n = Math.round(F[i] - f), to = mod(f + n); if (to !== f) { const left = F[i] - (f + n); go(i, 1, to); F[i] = to + left; } }
    },
    tick(dt) {
      let live = !!glow || !!hold?.on; if (st().watch) { const to = MX(api.s[api.s.length - 1]); if (mx !== to) { mx += (to - mx) * Math.min(1, dt * 9); if (Math.abs(mx - to) < .4) mx = to; live = true; } }
      if (mv) { live = true; mv.k = Math.min(1, mv.k + dt / mv.len); const e = mv.k * mv.k * (3 - 2 * mv.k), [i, how] = mv.m; (how ? F : D)[i] = mv.from + mv.by * e; if (mv.k >= 1) rush(); }
      st().pins.forEach((_, i) => { if (mv?.m[0] === i || hold?.i === i && hold.on) return; [D, F].forEach((A, h) => { const to = api.s[2 * i + h]; if (A[i] !== to) { A[i] += (to - A[i]) * Math.min(1, dt * 15); if (Math.abs(A[i] - to) < .01) A[i] = to; live = true; } }); });
      st().ties.forEach((_, t) => { const to = free(t) ? 1 : 0; if (lift[t] !== to) { lift[t] = clamp(lift[t] + Math.sign(to - lift[t]) * dt * 4, 0, 1); live = true; } });
      if (tip) { tip.t -= dt * .3; live = true; if (tip.t <= 0) tip = null; } if (bad) { bad.t -= dt * .8; live = true; if (bad.t <= 0) bad = null; } return live;
    },
    async play(m) { const W = t => new Promise(q => setTimeout(q, t)), [i, how, to] = m; glow = null; if (i === 'by') { api.commit(R.apply(st(), api.s, m)); return W(500); } const by = how ? twist(i, to) : to - api.s[2 * i]; mv = { m, k: 0, from: how ? api.s[2 * i + 1] : D[i], by, len: .28 + Math.abs(by) * .14 }; snd.cut(how ? 'hit' : 'creak', { len: .3, vol: .25 }); api.wake(); while (mv) await W(16); await W(140); }, glow(m) { glow = m; },
    draw(g, now) {
      const s = st(), night = api.night;
      s.pins.forEach((p, i) => {
        const x = X(D[i]), y = Y[i]; for (const [q, f] of p.walls) if (f === 3) wall(g, f, X(q), y, night);
        put(g, 'rod' + i, x - 21 + 93.5, y, { night, shade: 4 });
        for (const [q, f] of p.walls) if (f % 2 === 0) wall(g, f, X(q), y, night);
        for (const [o, t] of p.teeth) { const f = mod(F[i] + t), a = Math.floor(f), k = f - a; for (const [n, al] of k < .02 ? [[a, 1]] : [[a, 1], [(a + 1) % 4, clamp(k * 1.6 - .3, 0, 1)]]) { const [nm, c] = FACE[n % 4], h = { up: 40.8, near: 27, down: 40.8, far: 30 }[nm]; if (al === 1 && k > .7 && n === a) continue; put(g, nm, x + o * S, y + (.5 - c) * h, { night, w: 30, h, a: al, shade: 2 }); } }
        for (const [q, f] of p.walls) if (f === 1) wall(g, f, X(q), y, night);
        for (const [o, t] of p.teeth) badge(g, mod(Math.round(F[i] + t)), x + o * S, y - 1, 7.5, night);
      });
      s.pins.forEach((_, i) => { if (!tied(i)) round(g, Math.min(X(D[i]) + 173, 400), Y[i], night); });
      s.ties.forEach(([i, d, f, j, k], t) => {
        const on = free(t) && !hold?.on, x = EDGE(k), y = PIVOT(j), l = lift[t], r = Math.PI / 2 * (1 - l) - .2 * l; put(g, 'base', x + 11, y + 8, { night, shade: 2 }); g.save(); g.translate(x, y); g.rotate(r); put(g, 'arm', 26, 0, { night, shade: 2 }); g.restore(); plate(g, x, y, 21, 21, night, on); g.fillStyle = on ? INK : CREAM; sign(g, t, x, y, 6);
        const ax = X(d), ay = ANCHOR(i); g.strokeStyle = on ? LIT : night ? '#9c8f6c' : INK; g.lineWidth = 3; g.beginPath(); g.moveTo(ax - 23, ay - 22); g.lineTo(ax - 23, ay - 10); g.stroke(); plate(g, ax - 9, ay, 48, 24, night, on); g.fillStyle = g.strokeStyle = on ? INK : CREAM; mark(g, f, ax - 21, ay, 6.4); sign(g, t, ax + 3, ay, 7);
      });
      // the second showing: a hoop round one bore and the pin that turns only while the other rests in it, with one sign; the third: the mate under two tongues
      const C = pal(night); if (s.loop) { const [i, d, j] = s.loop, on = api.s[2 * i] === d, x = X(d) - 22; for (const [c, w] of [[INK, 8], [on ? LIT : '#a9a29a', 4.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, Y[i], 9, 31, 0, 0, 7); g.stroke(); } token(g, 6, x, Y[i] - 40, 10, C, on); for (const [c, w] of [[INK, 7], [on ? LIT : '#a9a29a', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(23, Y[j] - 24, 15, .6, 5.2); g.stroke(); } token(g, 6, 23, Y[j] - 24, 9, C, on); }
      if (s.watch) { const at = api.s[api.s.length - 1]; s.watch.forEach((t, b) => { box(g, MX(b), MY + 4, 76, 12, 6, C.wood, C.ink, 2); plate(g, MX(b) + 42, MY - 28, 26, 26, night, at === b); g.fillStyle = at === b ? INK : CREAM; sign(g, t, MX(b) + 42, MY - 28, 7); }); mate(g, mx, MY, 4, C); }
      s.pins.forEach((_, i) => badge(g, mod(Math.round(F[i])), X(D[i]) - 22, Y[i], 9.5, night, false));
      if (api.count === 0 && !mv && !hold && !glow && !tip && !api.busy) s.pins.forEach((_, i) => { const x = free4(i); ways(g, x, Y[i], 0, 9); ways(g, x, Y[i], Math.PI / 2, 9); });
      if (glow?.[0] === 'by') ring(g, MX(glow[1]), MY - 24, 60, 64, now); else if (glow) { const [i, how, to] = glow, y = Y[i]; ring(g, clamp(X(D[i]) + 40, 0, 330), y, 130, 62, now); if (how) { badge(g, to, X(D[i]) - 23, y - 26, 12, night, true); } else { const x = X(to) - 23, z = Math.sign(to - D[i]); g.fillStyle = LIT; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + z * 13, y); g.lineTo(x - z * 5, y - 11); g.lineTo(x - z * 5, y + 11); g.closePath(); g.fill(); g.stroke(); } }
      if (tip) { g.globalAlpha = Math.min(1, tip.t * 4); for (const [x, y, w, h, r] of tip.pts) ring(g, x, y, w, h, now, r); g.globalAlpha = 1; }
      if (bad) spark(g, bad.x, bad.y, bad.t);
    }
  };
}
export default { load, sounds: ['creak', 'dull', 'hit'], color: { day: '#c98a45', night: '#1a2036' }, top: -26, get bottom() { return H + more; }, scene, make: api => folds(make(api)) };
