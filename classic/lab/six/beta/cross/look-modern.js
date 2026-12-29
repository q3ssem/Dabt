// The market crossing seen from its roofs. Each street has two lanes: on one the cars wait with their faces to the crossing, and by the other they drive out to the end and are gone. The arrow on a car shows its street. The lamps in the yard are the signals: one burns, the others are still to come.
import * as R from './rules.js'; import MAP from './pieces.js'; import { loader } from '../../engines/lab/2/art.js'; import { art, pic } from '../../engines/ink/2.js'; import * as ink from '../../engines/ink/1.js'; import { halo, slice } from '../../engines/ink/3.js';
// the kind of car that lives down each street
const KIND = { 1: [0, 1, 3, 2], 2: [0, 1, 4, 2, 5, 3] };
const V = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }, H = 22, ROAD = 44, Z = .86, X = 215;
// people keep to the right: seen from the crossing, the lane that leaves is on the right hand, the one that comes on the left
const street = (way, y, board, first, gap) => { const [dx, dy] = V[way], rx = -dy * H, ry = dx * H; return { way, y, board, dx, dy, in: [X - rx, y - ry], out: [X + rx, y + ry], first, gap, at(i) { const k = first + i * gap; return [X - rx + dx * k, y - ry + dy * k]; } }; };
const PLAN = {
  1: { streets: [street('N', 432, [306, 340], 90, 52), street('W', 432, [124, 362], 88, 51), street('E', 432, [306, 502], 88, 51), street('S', 432, [128, 502], 90, 52)], lamps: [84, 560] },
  2: { streets: [street('N', 322, [306, 246], 76, 52), street('W', 322, [124, 252], 82, 51), street('E', 322, [306, 394], 82, 51), street('S', 542, [128, 612], 76, 52), street('W', 542, [124, 472], 82, 51), street('E', 542, [306, 612], 82, 51)], lamps: [84, 418] }
};
const P = st => PLAN[st.map].streets, LONG = 700;
/** the way of a car as many near points: along its lane, round the corners, and out to the end of its street */
function road(st, a, b) {
  const p = P(st), A = p[a], B = p[b], L = [A.at(0)], to = (x, y) => L.push([x, y]), y = A.in[1]; let lane = A.dy === 0 ? null : A.in[0]; // lane: the x we drive on when we go up or down
  if (B.y !== A.y) { const l = B.y > A.y ? X - H : X + H; if (lane === null) to(l, y); else if (lane !== l) { to(lane, A.y); to(l, A.y); } lane = l; } // the other crossing: through the passage, down on one side and up on the other
  if (B.dy === 0) { if (lane !== null) to(lane, B.out[1]); else if (y !== B.out[1]) { to(X, y); to(X, B.out[1]); } }
  else if (lane === null) to(B.out[0], y); else if (lane !== B.out[0]) { to(lane, B.y); to(B.out[0], B.y); }
  to(B.out[0] + B.dx * LONG, B.out[1] + B.dy * LONG); const w = smooth(L), e = w.o.findIndex(([x, y]) => x < -40 || x > 470 || y < -44 || y > 976); if (e > 0) w.len = w.D[e];
  // from where on it is clear of the crossings
  const far = w.o.findIndex((q, i) => i > 3 && ((q[0] - X) * B.dx + (q[1] - B.y) * B.dy) > 74); w.clear = far > 0 ? w.D[far] : w.len; return w;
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
  p.forEach(q => { for (const k of q.dx ? [96, 176] : [100, 190]) { g.save(); g.translate(q.out[0] + q.dx * k, q.out[1] + q.dy * k); g.rotate(Math.atan2(q.dy, q.dx)); g.globalAlpha = .7; g.beginPath(); g.moveTo(-15, -2.5); g.lineTo(2, -2.5); g.lineTo(2, -9); g.lineTo(15, 0); g.lineTo(2, 9); g.lineTo(2, 2.5); g.lineTo(-15, 2.5); g.closePath(); g.fill(); g.restore(); } });
  // the board of each street some car leaves by
  const go = new Set(st.in.flat()); p.forEach((q, i) => { if (!go.has(i)) return; const [x, y] = q.board; slice(g, 'plaque', x - 31, y - 20, 62, 40, 14, 9, { night: nt ? .2 : 0 }); pic(g, 's' + KIND[st.map][i], x, y, 38, null, { night: nt ? .08 : 0 }); });
}
/** a round mark with an arrow: which way the car leaves */
function arrow(g, x, y, [dx, dy], r = 9) { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#fff6e0'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#3a281e'; g.stroke(); g.rotate(Math.atan2(dy, dx)); g.scale(r / 9, r / 9); g.beginPath(); g.moveTo(-5.6, -1.7); g.lineTo(.4, -1.7); g.lineTo(.4, -5.2); g.lineTo(6.2, 0); g.lineTo(.4, 5.2); g.lineTo(.4, 1.7); g.lineTo(-5.6, 1.7); g.closePath(); g.fillStyle = '#b3301f'; g.fill(); g.restore(); }
function make(api) {
  const { snd } = api; let hold = -1, trips = [], bad = null, glow = -1, step = [0, 0, 0, 0, 0, 0], flash = 0;
  const st = () => api.st, p = () => P(st()), waits = i => trips.filter(t => t.a === i && t.d < 0).length;
  const over = (x, y) => { let b = -1; p().forEach((q, i) => { const lx = x - X, ly = y - q.y, f = lx * q.dx + ly * q.dy, side = Math.abs(lx * q.dy + ly * q.dx), lane = q.dx ? y - q.in[1] : x - q.in[0]; if (f > 46 && side < 52 && Math.abs(lane) < 34 && (q.dx || f < 330) && !(st().map === 2 && q.dy && (i === 0) === (y > q.y))) b = i; }); return b; };
  const go = i => {
    const s = api.s, b = R.exit(st(), s, i); if (b < 0) return; if (!R.can(st(), s, i)) { bad = { i, t: 1 }; snd.cut('dull', { len: .2, vol: .45, rate: .7 }); api.say(api.word('out'), 3400); return api.wake(); }
    const joins = R.joins(st(), s, i), w = road(st(), i, b); trips.push({ a: i, b, k: KIND[st().map][b], w, d: -.01, n: s.n + (joins ? 0 : 1) }); if (!joins) { flash = 1; snd.cut('click', { len: .14, vol: .45, rate: .8 }); }
    glow = -1; snd.tone([523, 587, 659, 784][Math.min(3, joins ? s.g.length : 0)], .28, .07); api.commit(R.apply(st(), s, i)); api.wake();
  };
  // the arrow that shows where a car goes: one whole line, its head always in sight before the car
  const dots = (g, w, d, now, c, al = 1) => {
    const end = Math.min(w.clear === undefined ? w.len : Math.max(w.clear + 62, d + 46), w.D[w.D.length - 1]), a = along(w, Math.max(0, d)), z = along(w, end); if (end - d < 16) return;
    const q = [[a[0], a[1]], ...w.o.filter((_, j) => w.D[j] > d + 1 && w.D[j] < end - 9)], line = () => { g.beginPath(); q.forEach((m, j) => (j ? g.lineTo(...m) : g.moveTo(...m))); g.stroke(); }, head = k => { g.beginPath(); g.moveTo(3 + k, 0); g.lineTo(-13 - k * .6, -11 - k); g.lineTo(-13 - k * .6, 11 + k); g.closePath(); g.fill(); };
    g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = g.fillStyle = '#3a281e'; line(); g.save(); g.translate(z[0], z[1]); g.rotate(Math.atan2(z[3], z[2])); head(3); g.restore(); g.lineWidth = 6; g.strokeStyle = g.fillStyle = c; line(); g.translate(z[0], z[1]); g.rotate(Math.atan2(z[3], z[2])); head(0); g.restore();
  };
  const trace = (g, w) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.beginPath(); w.o.forEach((m, j) => { if (w.D[j] < 30 || w.D[j] > w.len) return; g.lineTo(...m); }); g.lineWidth = 20; g.strokeStyle = api.night ? 'rgba(96,206,130,.2)' : 'rgba(64,150,72,.26)'; g.stroke(); g.restore(); };
  return {
    get idle() { return !trips.length; }, way(i) { return [p()[i].at(0), p()[i].at(0)]; }, sync() { hold = glow = -1; bad = null; trips = []; step = step.map(() => 0); flash = 0; }, rush() { glow = -1; },
    down(x, y) { const i = over(x, y); hold = i >= 0 && R.exit(st(), api.s, i) >= 0 ? i : -1; }, move(x, y) { if (hold >= 0 && over(x, y) !== hold) hold = -1; }, up() { const i = hold; hold = -1; if (i >= 0) go(i); },
    tick(dt) {
      let live = hold >= 0 || glow >= 0 || trips.length > 0;
      // a car of a later signal waits until those before it are clear of the crossings, and one behind another until that one has left
      for (const t of trips) { if (t.d >= 0) { t.d += dt * Math.min(400, 130 + t.d * 2.6); continue; } if (!trips.some(q => q !== t && (q.n < t.n || (q.a === t.a && trips.indexOf(q) < trips.indexOf(t))) && q.d < q.w.clear)) { t.d = 0; step[t.a] = 1; snd.cut('scrape', { len: .5, vol: .2, rate: .7, low: 1400 }); } }
      trips = trips.filter(t => t.d < t.w.len); step.forEach((v, i) => { if (v > 0) { step[i] = Math.max(0, v - dt * 2.2); live = true; } }); if (flash > 0) { flash = Math.max(0, flash - dt * 1.6); live = true; } if (bad) { live = true; if ((bad.t -= dt * 1.4) <= 0) bad = null; } return live;
    },
    async play(i) { go(i); await new Promise(r => setTimeout(r, 640)); }, async finale() { while (trips.length) await new Promise(r => setTimeout(r, 30)); }, glow(m) { if (m.back) return api.say(api.word('back'), 3600); glow = m; api.say(api.word('this'), 3200); },
    draw(g, now) {
      const S = st(), s = api.s, q = p(), nt = api.night, night = nt ? .15 : 0, beat = .55 + .45 * Math.sin(now / 200), all = [], K = KIND[S.map], dir = b => [q[b].dx, q[b].dy];
      // the green ways of this signal; a new car is shown its way, red where it would cut one of them
      for (const [a, b] of s.g) trace(g, road(S, a, b)); const on = hold >= 0 ? hold : glow; if (on >= 0 && R.exit(S, s, on) >= 0) dots(g, road(S, on, R.exit(S, s, on)), 22, now, R.joins(S, s, on) ? '#c9f2b0' : '#ffb27a'); for (const t of trips) dots(g, t.w, Math.max(0, t.d) + 18, now, '#fff3c4');
      const later = {}; for (const t of trips) if (t.d < 0) { const n = later[t.a] = (later[t.a] ?? -1) + 1, Q = q[t.a], e = step[t.a], [x, y] = Q.at(n + e * e * (3 - 2 * e)); all.push({ k: t.k, b: t.b, v: view(-Q.dx, -Q.dy), x, y }); } else { const [x, y, dx, dy] = along(t.w, t.d); all.push({ k: t.k, b: t.b, v: view(dx, dy), x, y }); }
      S.in.forEach((r, i) => { const Q = q[i], e = step[i], w = waits(i); for (let j = s.p[i]; j < r.length; j++) { const n = j - s.p[i] + w, [x, y] = Q.at(n + e * e * (3 - 2 * e)), first = j === s.p[i]; all.push({ k: K[r[j]], b: r[j], v: view(-Q.dx, -Q.dy), x, y, up: first && on === i, bad: first && bad?.i === i }); } });
      all.sort((a, b) => a.y - b.y); for (const c of all) { const lift = c.up ? 4 + 2.5 * beat : 0; car(g, c.k, c.v, c.x, c.y, { night, lift }); arrow(g, c.x, c.y - lift - art[c.v[0] + c.k].height / 6 * Z + 1, dir(c.b)); if (c.bad) halo(g, c.x, c.y, 50, 50, { c: '#e2482c', a: Math.min(1, bad.t * 2) }); }
      // the signals, from the right: spent, burning, still to come
      const [lx, ly] = PLAN[S.map].lamps, n = S.max, U = Math.min(26, 128 / n), w = n * U + 26; slice(g, 'plaque', lx - w / 2, ly - 22, w, 44, 14, 9, { night: nt ? .2 : 0 }); for (let i = 1; i <= n; i++) { const x = lx + w / 2 - 13 - (i - .5) * U, r = Math.min(9.5, U * .4), now_ = i === s.n; g.beginPath(); g.arc(x, ly, r + (now_ ? 1.5 + flash * 4 : 0), 0, 7); g.fillStyle = i < s.n ? '#8d7b68' : now_ ? '#4fbf3f' : '#f2c23a'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#3a281e'; g.stroke(); if (i < s.n) { g.beginPath(); g.moveTo(x - r * .5, ly - r * .5); g.lineTo(x + r * .5, ly + r * .5); g.moveTo(x + r * .5, ly - r * .5); g.lineTo(x - r * .5, ly + r * .5); g.stroke(); } else if (nt || now_) ink.glow(g, x, ly, now_ ? 26 : 16, now_ ? .5 : .2); }
    }
  };
}
export default { load: loader(MAP, [], ['bg', 'bg2']), rev: 23, wait: 2500, sounds: ['dull', 'scrape', 'click', 'hit'], color: { day: '#e7b98f', night: '#2c3358' }, top: 176, bottom: 712, scene, make };
