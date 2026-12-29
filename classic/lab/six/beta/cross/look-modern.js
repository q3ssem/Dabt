// The market crossing seen from its roofs. Each street has two lanes: on one the cars wait with their faces to the crossing, and by the other they leave and are gone. The arrow on a car shows by which street it leaves; the board of that street has its picture and a lamp, green while the way is free.
import * as R from './rules.js'; import MAP from './pieces.js'; import { loader } from '../../engines/lab/2/art.js'; import { art, pic } from '../../engines/ink/2.js'; import * as ink from '../../engines/ink/1.js'; import { halo, slice } from '../../engines/ink/3.js';
const V = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }, H = 22, ROAD = 44, Z = .86, X = 215;
// people keep to the right: seen from the crossing, the lane that leaves is on the right hand, the one that comes on the left
const street = (way, y, board, first, gap) => { const [dx, dy] = V[way], rx = -dy * H, ry = dx * H; return { way, y, board, dx, dy, in: [X - rx, y - ry], out: [X + rx, y + ry], first, gap, at(i) { const k = first + i * gap; return [X - rx + dx * k, y - ry + dy * k]; } }; };
const PLAN = {
  1: [street('N', 432, [308, 330], 90, 52), street('W', 432, [118, 362], 88, 51), street('E', 432, [312, 502], 88, 51), street('S', 432, [122, 520], 90, 52)],
  2: [street('N', 322, [308, 238], 76, 52), street('W', 322, [118, 252], 82, 51), street('E', 322, [312, 394], 82, 51), street('S', 542, [122, 632], 76, 52), street('W', 542, [118, 472], 82, 51), street('E', 542, [312, 612], 82, 51)]
};
const P = st => PLAN[st.map], LONG = 700;
/** the way of a car as many near points: along its lane, round the corners, then out of sight, or to the place it stands in at street b (n places from the crossing) */
function road(st, a, b, from, n = -1) {
  const p = P(st), L = [from], A = p[a], B = p[b], to = (x, y) => L.push([x, y]), flat = A.dy === 0, y = A.in[1]; let lane = flat ? null : A.in[0]; // lane: the x we drive on when we go up or down
  if (B.y !== A.y) { const l = B.y > A.y ? X - H : X + H; if (lane === null) to(l, y); else if (lane !== l) { to(lane, A.y); to(l, A.y); } lane = l; } // the other crossing: through the passage, down on one side and up on the other
  const k = n < 0 ? LONG : B.first + n * B.gap + 12;
  if (B.dy === 0) { if (lane !== null) to(lane, B.out[1]); else if (y !== B.out[1]) { to(X, y); to(X, B.out[1]); } }
  else if (lane === null) to(B.out[0], y); else if (lane !== B.out[0]) { to(lane, B.y); to(B.out[0], B.y); }
  to(B.out[0] + B.dx * k, B.out[1] + B.dy * k); if (n >= 0) { to(B.in[0] + B.dx * k, B.in[1] + B.dy * k); to(...B.at(n)); }
  return smooth(L);
}
function smooth(L) {
  L = L.map(q => [q[0], q[1]]).filter((q, i, l) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > .5); const o = [L[0]], add = (x, y) => { const q = o[o.length - 1], d = Math.hypot(x - q[0], y - q[1]), n = Math.max(1, Math.ceil(d / 5)); for (let i = 1; i <= n; i++) o.push([q[0] + (x - q[0]) * i / n, q[1] + (y - q[1]) * i / n]); };
  for (let i = 1; i < L.length; i++) { const [x, y] = L[i], q = L[i + 1], w = L[i - 1]; if (!q) { add(x, y); break; } const d0 = Math.hypot(x - w[0], y - w[1]), d1 = Math.hypot(q[0] - x, q[1] - y), r = Math.min(20, d0 / 2, d1 / 2), A = [x + (w[0] - x) * r / d0, y + (w[1] - y) * r / d0], B = [x + (q[0] - x) * r / d1, y + (q[1] - y) * r / d1]; add(...A); for (let t = 1; t <= 6; t++) { const u = t / 6, v = 1 - u; o.push([v * v * A[0] + 2 * u * v * x + u * u * B[0], v * v * A[1] + 2 * u * v * y + u * u * B[1]]); } }
  const D = [0]; for (let i = 1; i < o.length; i++) D.push(D[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); return { o, D, len: D[D.length - 1] };
}
const along = (w, d) => { let i = 1; while (i < w.D.length - 1 && w.D[i] < d) i++; const t = Math.min(1, (d - w.D[i - 1]) / (w.D[i] - w.D[i - 1] || 1)), a = w.o[i - 1], b = w.o[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, b[0] - a[0], b[1] - a[1], i]; };
// how a car looks when it goes some way: the front coming down, the back going up, the side
const view = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? ['s', dx > 0 ? 1 : -1] : [dy > 0 ? 'f' : 'b', 1]);
function car(g, k, [v, f], x, y, { night = 0, s = 1, lift = 0, a = 1 } = {}) { const n = v + k, i = art[n]; s *= Z; const w = i.width / 3 * s, h = i.height / 3 * s; g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(40,14,10,.32)'; g.beginPath(); g.ellipse(x, y + h * .42 + lift, w * .5, 6, 0, 0, 7); g.fill(); g.translate(x, y - lift); g.scale(f, 1); pic(g, n, 0, 0, w, h, { night }); if (night) ink.glow(g, v === 's' ? w * .5 : 0, h * .14, v === 'f' ? 24 : 13, v === 'b' ? .12 : .4); g.restore(); }
function scene(g, b, api) {
  const st = api.st, nt = api.night, p = P(st), i = art[(st.map === 1 ? 'bg_' : 'bg2_') + (nt ? 'night' : 'day')], chalk = nt ? 'rgba(206,218,255,.55)' : 'rgba(255,246,226,.92)';
  for (let u = Math.floor(b.x / 430); u * 430 < b.x + b.w; u++) for (let v = Math.floor(b.y / 932); v * 932 < b.y + b.h; v++) { const X = u & 1, Y = v & 1; g.save(); g.translate((u + (X ? 1 : 0)) * 430, (v + (Y ? 1 : 0)) * 932); g.scale(X ? -1 : 1, Y ? -1 : 1); g.drawImage(i, 0, 0, 430.4, 932.4); g.restore(); }
  // the line between the lanes, and arrows on the lane that leaves
  const k0 = st.map === 1 ? 66 : 50, mark = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }; g.strokeStyle = chalk; g.fillStyle = chalk; g.lineWidth = 3; g.lineCap = 'butt'; g.setLineDash([15, 11]);
  for (const q of p) mark(X + q.dx * k0, q.y + q.dy * k0, X + q.dx * LONG, q.y + q.dy * LONG); if (st.map === 2) mark(X, 322 + k0, X, 542 - k0); g.setLineDash([]);
  p.forEach((q, j) => {
    if (st.go[j] >= 0) for (const k of q.dx ? [96, 176] : [100, 190]) { g.save(); g.translate(q.out[0] + q.dx * k, q.out[1] + q.dy * k); g.rotate(Math.atan2(q.dy, q.dx)); g.globalAlpha = .75; g.beginPath(); g.moveTo(-15, -2.5); g.lineTo(2, -2.5); g.lineTo(2, -9); g.lineTo(15, 0); g.lineTo(2, 9); g.lineTo(2, 2.5); g.lineTo(-15, 2.5); g.closePath(); g.fill(); g.restore(); }
    // the places to wait in
    g.save(); g.globalAlpha = .7; g.lineWidth = 1.8; g.setLineDash([6, 6]); for (let n = 0; n < st.cap[j]; n++) { const [x, y] = q.at(n), w = q.dx ? 46 : 36, h = q.dx ? 36 : 44; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 7); g.stroke(); } g.restore();
  });
}
const LAMP = { on: '#4fae3f', off: '#c8402c' };
/** a round mark with an arrow: which way the car leaves */
function arrow(g, x, y, [dx, dy], r = 9) { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#fff6e0'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#3a281e'; g.stroke(); g.rotate(Math.atan2(dy, dx)); g.scale(r / 9, r / 9); g.beginPath(); g.moveTo(-5.6, -1.7); g.lineTo(.4, -1.7); g.lineTo(.4, -5.2); g.lineTo(6.2, 0); g.lineTo(.4, 5.2); g.lineTo(.4, 1.7); g.lineTo(-5.6, 1.7); g.closePath(); g.fillStyle = '#b3301f'; g.fill(); g.restore(); }
function make(api) {
  const { snd } = api; let hold = null, sel = -1, trips = [], bad = null, glow = null;
  const st = () => api.st, p = () => P(st()), place = (i, j) => st().cap[i] - 1 - j, spot = (i, j) => p()[i].at(place(i, j)), top = i => spot(i, api.s[i].length - 1);
  const head = k => { const q = p()[R.home(st(), k)]; return [q.dx, q.dy]; };
  const way = (a, b, from) => road(st(), a, b, from || top(a), R.leaves(st(), api.s, a, b) ? -1 : place(b, api.s[b].length));
  const over = (x, y) => { let b = -1; p().forEach((q, i) => { const lx = x - X, ly = y - q.y, f = lx * q.dx + ly * q.dy, side = Math.abs(lx * q.dy + ly * q.dx); if (f > 40 && side < 47 && (q.dx || f < 330) && !(st().map === 2 && q.dy && (i === 0) === (y > q.y))) b = i; }); p().forEach((q, i) => { if (st().go[i] >= 0 && Math.abs(x - q.board[0]) < 46 && Math.abs(y - q.board[1]) < 24) b = i; }); return b; };
  const no = (i, w) => { bad = { i, t: 1 }; snd.cut('dull', { len: .2, vol: .45, rate: .7 }); api.say(api.word(w), 2600); api.wake(); };
  const cut = w => { const e = w.o.findIndex(([x, y]) => x < -40 || x > 470 || y < -44 || y > 976); if (e > 0) w.len = w.D[e]; return w; };
  const go = (a, b, from) => {
    const s = api.s; if (a === b || !s[a].length) return; if (s[b].length >= st().cap[b]) return no(b, 'full');
    const out = R.leaves(st(), s, a, b), k = R.front(s, a), w = way(a, b, from), n = R.apply(st(), s, [a, b]), rest = s[a].slice(0, -1); trips = trips.filter(t => !(t.b === a && !t.out));
    trips.push({ a, b, k, w: out ? cut(w) : w, d: 0, out }); if (rest.length && !n[a].length) [...rest].reverse().forEach((q, i) => trips.push({ a, b: a, k: q, w: cut(road(st(), a, a, spot(a, rest.length - 1 - i))), d: -(150 + i * 110), out: true })); // nobody is left in its own street but them: they go too
    sel = -1; glow = null; snd.cut('scrape', { len: .5, vol: .2, rate: .7, low: 1400 }); if (out) [523, 659].forEach((f, i) => snd.tone(f, .25, .07, i * .08)); api.commit(n); api.wake();
  };
  const tap = i => { const s = api.s; if (!s[i].length) { sel = -1; return; } const h = R.home(st(), R.front(s, i)); if (h !== i && R.leaves(st(), s, i, h)) return go(i, h); if (sel === i) { sel = -1; return; } sel = i; snd.cut('click', { len: .1, vol: .3 }); api.say(api.word('to'), 2600); };
  // the moving line that shows where a car goes
  const dots = (g, w, d, now, c, al = 1) => { const i = along(w, Math.max(0, d))[4], q = w.o.slice(i).filter((_, j) => w.D[i + j] <= w.len); if (q.length < 2) return; g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = 'round'; g.beginPath(); q.forEach((m, j) => (j ? g.lineTo(...m) : g.moveTo(...m))); g.setLineDash([.1, 13]); g.lineDashOffset = api.calm.matches ? 0 : -now / 26; g.lineWidth = 9; g.strokeStyle = '#3a281e'; g.stroke(); g.lineWidth = 5.5; g.strokeStyle = c; g.stroke(); g.restore(); };
  return {
    get idle() { return !trips.length; }, way([a, b]) { return [top(a), p()[b].at(1)]; }, sync() { hold = bad = glow = null; trips = []; sel = -1; }, rush() { trips = []; glow = null; },
    down(x, y) { hold = null; const i = over(x, y); if (i < 0) { sel = -1; return; } if (sel >= 0 && i !== sel) { const a = sel; sel = -1; return go(a, i); } hold = { i, x, y, X: x, Y: y, go: false }; },
    move(x, y) { if (!hold) return; hold.X = x; hold.Y = y; if (!hold.go && Math.hypot(x - hold.x, y - hold.y) > 14) { if (!api.s[hold.i].length) { hold = null; return; } hold.go = true; sel = -1; snd.cut('click', { len: .1, vol: .3 }); } },
    up(x, y) { const h = hold; hold = null; if (!h) return; if (!h.go) return tap(h.i); const i = over(x, y); if (i >= 0 && i !== h.i) go(h.i, i); },
    tick(dt) { let live = !!hold || !!glow || sel >= 0 || trips.length > 0; for (const t of trips) t.d += dt * (t.d < 0 ? 330 : Math.min(430, 150 + t.d * 3.2, t.out ? 999 : 60 + (t.w.len - t.d) * 5)); trips = trips.filter(t => t.d < t.w.len - .5); if (bad) { live = true; if ((bad.t -= dt * 1.4) <= 0) bad = null; } return live; },
    async play([a, b]) { go(a, b); await new Promise(r => setTimeout(r, 1150)); }, async finale() { while (trips.length) await new Promise(r => setTimeout(r, 30)); }, glow(m) { glow = m; api.say(api.word('this'), 3200); },
    draw(g, now) {
      const S = st(), s = api.s, q = p(), nt = api.night, night = nt ? .15 : 0, beat = .55 + .45 * Math.sin(now / 200), all = [], on = hold && s[hold.i].length ? hold.i : sel;
      const box = (i, c, a) => { const L = Array.from({ length: S.cap[i] }, (_, n) => q[i].at(n)), A = L[0], Z = L[L.length - 1], h = q[i].dx; halo(g, (A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2, Math.abs(A[0] - Z[0]) + (h ? 52 : 42), Math.abs(A[1] - Z[1]) + (h ? 42 : 50), { c, a, w: 3 }); };
      if (bad) box(bad.i, '#e2482c', Math.min(1, bad.t * 2));
      if (on >= 0) { const h = R.home(S, R.front(s, on)), to = hold?.go ? over(hold.X, hold.Y) : -1; q.forEach((_, i) => { if (R.can(S, s, [on, i]) && i !== to) box(i, '#8fe0b4', .35 + .25 * beat); }); if (h !== on && R.leaves(S, s, on, h)) dots(g, way(on, h), 22, now, '#fff3c4'); if (to >= 0 && to !== h && R.can(S, s, [on, to])) dots(g, way(on, to), 22, now, '#ffd9a0'); }
      if (glow) dots(g, way(...glow), 22, now, '#ffd84d'); for (const t of trips) if (t.d >= 0) dots(g, t.w, t.d + 18, now, '#fff3c4');
      s.forEach((r, i) => { const Q = q[i], away = trips.filter(t => t.b === i && !t.out).length; r.forEach((k, j) => { if (j >= r.length - away) return; const [x, y] = spot(i, j), last = j === r.length - 1; all.push({ k, v: view(-Q.dx, -Q.dy), x, y, up: last && (on === i || glow?.[0] === i), drag: last && hold?.go && on === i }); }); });
      for (const t of trips) { const [x, y, dx, dy] = along(t.w, Math.max(0, t.d)); all.push({ k: t.k, v: view(dx, dy), x, y, still: t.d <= 0 }); }
      const mark = (c, x, y, s = 1) => { const h = art[c.v[0] + c.k].height / 3 * Z * s; arrow(g, x, y - h / 2 + 1, head(c.k), 9 * s); };
      all.sort((a, b) => a.y - b.y); for (const c of all) { const lift = c.up && !c.drag ? 4 + 2.5 * beat : 0; car(g, c.k, c.v, c.x, c.y, { night, lift, a: c.drag ? .35 : 1 }); if (!c.drag) mark(c, c.x, c.y - lift); }
      // the board of a street: who leaves by it, and the lamp
      q.forEach((Q, i) => { if (S.go[i] < 0) return; const [x, y] = Q.board, free = !s[i].length; slice(g, 'plaque', x - 43, y - 20, 86, 40, 14, 9, { night: nt ? .2 : 0 }); pic(g, 's' + S.go[i], x + 12, y, 38, null, { night: nt ? .08 : 0 }); g.beginPath(); g.arc(x - 23, y, 8.5, 0, 7); g.fillStyle = free ? LAMP.on : LAMP.off; g.fill(); g.lineWidth = 2; g.strokeStyle = '#3a281e'; g.stroke(); g.beginPath(); g.arc(x - 25.5, y - 3, 2.4, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); if (nt) ink.glow(g, x - 23, y, 20, .3); });
      if (hold?.go && on >= 0) { const c = { k: R.front(s, on), v: ['s', head(R.front(s, on))[0] < 0 ? -1 : 1] }; car(g, c.k, c.v, hold.X, hold.Y - 30, { night, s: 1.2, lift: 5 }); mark(c, hold.X, hold.Y - 35, 1.2); }
    }
  };
}
export default { load: loader(MAP, [], ['bg', 'bg2']), rev: 22, wait: 2300, sounds: ['dull', 'scrape', 'click', 'hit'], color: { day: '#e7b98f', night: '#2c3358' }, top: 176, bottom: 712, scene, make };
