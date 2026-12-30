// The market crossing seen from its roofs. Each street has two lanes: on one the cars wait with their faces to the crossing, and by the other they leave and are gone. A board by the lane that leaves shows whose turn it is.
import * as R from './rules.js'; import MAP from './pieces.js'; import { loader } from '../../engines/lab/2/art.js'; import { art, pic } from '../../engines/ink/2.js'; import * as ink from '../../engines/ink/1.js'; import { halo, slice, wheels } from '../../engines/ink/3.js';
const V = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }, H = 26, ROAD = 52, Z = .87, X = 215;
// people keep to the right: seen from the crossing, the lane that leaves is on the right hand, the one that comes on the left
const street = (way, y, board, first, gap) => { const [dx, dy] = V[way], rx = -dy * H, ry = dx * H; return { way, y, board, dx, dy, in: [X - rx, y - ry], out: [X + rx, y + ry], first, gap, at(i) { const k = first + i * gap; return [X - rx + dx * k, y - ry + dy * k]; } }; };
const PLAN = {
  1: { streets: [street('N', 432, [356, 256], 80, 48), street('W', 432, [81, 258], 82, 53), street('E', 432, [349, 578], 82, 53), street('S', 432, [81, 616], 80, 48)], yard: { x: [138, 88, 38], y: 542, lane: 503, box: [8, 488, 155, 80], by: 0 } },
  2: { streets: [street('N', 330, [349, 193], 80, 48), street('W', 330, [81, 192], 82, 53), street('E', 330, [345, 461], 82, 53), street('S', 560, [81, 728], 80, 48), street('W', 560, [92, 404], 82, 53), street('E', 560, [349, 728], 82, 53)], yard: { x: [138, 88, 38], y: 679, lane: 640, box: [8, 625, 155, 80], by: 3 } }
};
const P = st => PLAN[st.map], LONG = 700;
/** the way of a car as many near points: along its lane, round the corners, and out of sight or into the yard */
function road(st, a, b, from) {
  const p = P(st), Y = p.yard, L = [from], A = a < R.YARD ? p.streets[a] : null, B = b < R.YARD ? p.streets[b] : null, to = (x, y) => L.push([x, y]);
  const ax = A ? A.in : [X - H, 0], cy = A ? A.y : p.streets[Y.by].y;
  if (!A) { to(from[0], Y.lane); to(X - H, Y.lane); }
  const flat = A && A.dy === 0; let y = A ? ax[1] : null, lane = flat ? null : A ? ax[0] : X - H; // lane: the x we drive on when we go up or down
  if (!B) { if (flat || lane !== X - H) { if (flat) to(X - H, y); else { to(lane, cy); to(X - H, cy); } } to(X - H, Y.lane); to(from[2] ?? 0, Y.lane); to(from[2] ?? 0, Y.y); return L.length ? smooth(L) : L; }
  const far = B.y !== cy; // the other crossing: through the passage, down on one side and up on the other
  if (far) { const l = B.y > cy ? X - H : X + H; if (lane === null) to(l, y); else if (lane !== l) { to(lane, cy); to(l, cy); } lane = l; }
  if (B.dy === 0) { if (lane !== null) to(lane, B.out[1]); else if (y !== B.out[1]) { to(X, y); to(X, B.out[1]); } to(X + B.dx * LONG, B.out[1]); }
  else { if (lane === null) to(B.out[0], y); else if (lane !== B.out[0]) { to(lane, B.y); to(B.out[0], B.y); } to(B.out[0], B.y + B.dy * LONG); }
  const w = smooth(L), gone = w.o.findIndex((q, i) => i > 3 && ((q[0] - X) * B.dx + (q[1] - B.y) * B.dy) > 88); w.clear = gone > 0 ? w.D[gone] : 0; return w;
}
function smooth(L) {
  L = L.map(q => [q[0], q[1]]).filter((q, i, l) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > .5); const o = [L[0]], add = (x, y) => { const q = o[o.length - 1], d = Math.hypot(x - q[0], y - q[1]), n = Math.max(1, Math.ceil(d / 5)); for (let i = 1; i <= n; i++) o.push([q[0] + (x - q[0]) * i / n, q[1] + (y - q[1]) * i / n]); };
  for (let i = 1; i < L.length; i++) { const [x, y] = L[i], q = L[i + 1], w = L[i - 1]; if (!q) { add(x, y); break; } const d0 = Math.hypot(x - w[0], y - w[1]), d1 = Math.hypot(q[0] - x, q[1] - y), r = Math.min(24, d0 / 2, d1 / 2), A = [x + (w[0] - x) * r / d0, y + (w[1] - y) * r / d0], B = [x + (q[0] - x) * r / d1, y + (q[1] - y) * r / d1]; add(...A); for (let t = 1; t <= 6; t++) { const u = t / 6, v = 1 - u; o.push([v * v * A[0] + 2 * u * v * x + u * u * B[0], v * v * A[1] + 2 * u * v * y + u * u * B[1]]); } }
  const D = [0]; for (let i = 1; i < o.length; i++) D.push(D[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); return { o, D, len: D[D.length - 1] };
}
const along = (w, d) => { let i = 1; while (i < w.D.length - 1 && w.D[i] < d) i++; const t = Math.min(1, (d - w.D[i - 1]) / (w.D[i] - w.D[i - 1] || 1)), a = w.o[i - 1], b = w.o[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, b[0] - a[0], b[1] - a[1], i]; };
// how a car looks when it goes some way: the front coming down, the back going up, the side
const view = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? ['s', dx > 0 ? 1 : -1] : [dy > 0 ? 'f' : 'b', 1]);
const WHEELS = { 0: [[.2447, .7945, .1058], [.8247, .7862, .1101]], 1: [[.2419, .8263, .1069], [.8178, .83, .1046]], 2: [[.2375, .8314, .0775], [.8633, .8255, .0803]], 3: [[.2169, .8341, .1088], [.8043, .8392, .1054]], 4: [[.1816, .8606, .0887], [.8567, .859, .0897]], 5: [[.2113, .8202, .0988], [.8078, .8101, .1045]] };
function car(g, k, [v, f], x, y, { night = 0, s = 1, lift = 0, a = 1, gone = 0 } = {}) { const n = v + k, i = art[n]; s *= Z; const w = i.width / 3 * s, h = i.height / 3 * s; g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(40,14,10,.32)'; g.beginPath(); g.ellipse(x, y + h * .42 + lift, w * .5, 6, 0, 0, 7); g.fill(); g.translate(x, y - lift); g.scale(f, 1); pic(g, n, 0, 0, w, h, { night }); if (v === 's' && gone) wheels(g, n, WHEELS[k], w, h, gone, night * .8); if (night) ink.glow(g, v === 's' ? w * .5 : 0, h * .14, v === 'f' ? 24 : 13, v === 'b' ? .12 : .4); g.restore(); }
/** a board with nothing on it, as wide as it must be */
const sign = (g, n, x, y, w, h, nt) => (art[n] ? slice(g, n, x, y, w, h, n === 'panel' ? 12 : 9, n === 'panel' ? 12 : 8, { night: nt ? .16 : 0 }) : slice(g, 'plaque', x, y, w, h, 14, 9, { night: nt ? .2 : 0 }));
function scene(g, b, api) {
  const st = api.st, nt = api.night, p = P(st), i = art[(st.map === 1 ? 'bg_' : 'bg2_') + (nt ? 'night' : 'day')], chalk = nt ? 'rgba(206,218,255,.55)' : 'rgba(255,246,226,.92)';
  for (let u = Math.floor(b.x / 430); u * 430 < b.x + b.w; u++) for (let v = Math.floor(b.y / 932); v * 932 < b.y + b.h; v++) { const X = u & 1, Y = v & 1; g.save(); g.translate((u + (X ? 1 : 0)) * 430, (v + (Y ? 1 : 0)) * 932); g.scale(X ? -1 : 1, Y ? -1 : 1); g.drawImage(i, 0, 0, 430.4, 932.4); g.restore(); }
  // the line between the lanes, and arrows on the lane that leaves
  const k0 = 60, mark = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }; g.strokeStyle = chalk; g.fillStyle = chalk; g.lineWidth = 3; g.lineCap = 'butt'; g.setLineDash([15, 11]);
  for (const q of p.streets) mark(X + q.dx * k0, q.y + q.dy * k0, X + q.dx * LONG, q.y + q.dy * LONG); if (st.map === 2) mark(X, 330 + k0, X, 560 - k0); g.setLineDash([]);
  p.streets.forEach((q, j) => { if (st.out[j].length) for (const k of q.dx ? [104, 180] : [104, 188]) { g.save(); g.translate(q.out[0] + q.dx * k, q.out[1] + q.dy * k); g.rotate(Math.atan2(q.dy, q.dx)); g.globalAlpha = .75; g.beginPath(); g.moveTo(-15, -2.5); g.lineTo(2, -2.5); g.lineTo(2, -9); g.lineTo(15, 0); g.lineTo(2, 9); g.lineTo(2, 2.5); g.lineTo(-15, 2.5); g.closePath(); g.fill(); g.restore(); } });
  // the yard, open to the street beside it
  const [x, y, w, h] = p.yard.box; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 7); g.fillStyle = st.map === 1 ? (nt ? '#58507c' : '#a87661') : nt ? '#3c4163' : '#5a5150'; g.fill();
  const edge = X - ROAD + 6, lay = () => { g.beginPath(); g.roundRect(x, y, w, h, 7); g.rect(x + w - 8, y + 2, edge - x - w + 8, 29); }; g.restore();
  if (art.ground) { g.save(); lay(); g.clip(); for (let u = x; u < edge; u += 60) for (let v = y; v < y + h; v += 60) pic(g, 'ground', u + 30, v + 30, 60.4, null, { night: nt ? .4 : 0 }); g.restore(); }
  g.beginPath(); g.moveTo(edge, y + 2); g.lineTo(x + 7, y + 2); g.quadraticCurveTo(x, y + 2, x, y + 9); g.lineTo(x, y + h - 7); g.quadraticCurveTo(x, y + h, x + 7, y + h); g.lineTo(x + w - 7, y + h); g.quadraticCurveTo(x + w, y + h, x + w, y + h - 7); g.lineTo(x + w, y + 31); g.lineTo(edge, y + 31); g.lineWidth = 3; g.strokeStyle = nt ? '#231f45' : '#7c4d30'; g.stroke();
  g.strokeStyle = chalk; for (let j = 0; j < st.yard; j++) { const c = p.yard.x[j]; g.beginPath(); g.moveTo(c - 22, p.yard.y - 23); g.lineTo(c - 22, p.yard.y + 22); g.lineTo(c + 22, p.yard.y + 22); g.lineTo(c + 22, p.yard.y - 23); g.stroke(); }
}
function make(api) {
  const { snd } = api; let hold = null, sel = -1, trips = [], bad = null, glow = null, step = [0, 0, 0, 0, 0, 0], turn = [0, 0, 0, 0, 0, 0];
  const st = () => api.st, p = () => P(st()), Y = j => [p().yard.x[j], p().yard.y], spot = a => (a >= R.YARD ? Y(a - R.YARD) : p().streets[a].at(0));
 
  const way = (a, b, from) => { const f = from || spot(a); return road(st(), a, b, b >= R.YARD ? [f[0], f[1], Y(b - R.YARD)[0]] : f); };
  const goals = a => { const o = R.outs(st(), api.s, a), y = a < R.YARD ? R.place(api.s) : -1; return y >= 0 ? [...o, y] : o; };
  // what is under the finger: a place of the yard, a car of a row, a street
  const over = (x, y) => { const [bx, by, bw, bh] = p().yard.box; if (x > bx - 6 && x < bx + bw + 4 && y > by - 2 && y < by + bh + 6) { let j = 0; p().yard.x.slice(0, st().yard).forEach((c, i, l) => { if (Math.abs(c - x) < Math.abs(l[j] - x)) j = i; }); return { yard: j, b: R.YARD }; } let b = -1, d = 0; p().streets.forEach((q, i) => { const lx = x - X, ly = y - q.y, f = lx * q.dx + ly * q.dy, side = Math.abs(lx * q.dy + ly * q.dx); if (f > 54 && side < 58 && (q.dx || f < 330) && !(st().map === 2 && q.dy && (i === 0) === (y > q.y))) b = i; if (st().out[i].length && Math.abs(x - q.board[0]) < 84 && Math.abs(y - q.board[1]) < 21) { b = i; d = 1; } }); return b < 0 ? null : { b, board: d, in: !d && Math.abs(p().streets[b].dx ? y - p().streets[b].in[1] : x - p().streets[b].in[0]) < 27 }; };
  const no = (a, w) => { bad = { a, t: 1 }; snd.cut('dull', { len: .2, vol: .45, rate: .7 }); api.say(api.word(w), 2800); api.wake(); };
  const go = (a, b, from) => {
    const s = api.s, k = R.who(st(), s, a); if (k < 0) return; if (b >= R.YARD) { if (a >= R.YARD) return no(a, 'stay'); b = R.place(s); if (b < 0) return no(a, 'full'); } else if (R.asks(st(), s, b) !== k) return no(a, 'turn');
    trips = trips.filter(t => !(t.b === a)); const w = way(a, b, from); if (b < R.YARD) { const e = w.o.findIndex(([x, y]) => x < -40 || x > 470 || y < -44 || y > 976); if (e > 0) w.len = w.D[e]; turn[b] = 1; }
    trips.push({ a, b, k, w, d: 0 }); if (a < R.YARD) step[a] = 1.7; sel = -1; glow = null; snd.cut('scrape', { len: .5, vol: .2, rate: .7, low: 1400 }); if (b < R.YARD) snd.tone(523 + 60 * (api.s.o.reduce((x, y) => x + y, 0) % 6), .25, .07); api.commit(R.apply(st(), s, [a, b])); if (!api.busy && !api.over && !R.moves(st(), api.s).length && R.left(st(), api.s)) api.say(api.word('stop'), 4200); api.wake();
  };
  const tap = a => { const o = R.outs(st(), api.s, a); if (o.length === 1) return go(a, o[0]); if (o.length > 1) { sel = sel === a ? -1 : a; if (sel === a) { snd.cut('click', { len: .1, vol: .3 }); api.say(api.word('pick'), 2600); } return; } if (a >= R.YARD) return no(a, 'stay'); go(a, R.YARD); };
  // the arrow that shows where a car goes: one whole line, its head always in sight before the car
  const dots = (g, w, d, now, c, al = 1) => {
    const end = Math.min(w.clear === undefined ? w.len : Math.max(w.clear + 62, d + 46), w.D[w.D.length - 1]), a = along(w, Math.max(0, d)), z = along(w, end); if (end - d < 16) return;
    const q = [[a[0], a[1]], ...w.o.filter((_, j) => w.D[j] > d + 1 && w.D[j] < end - 9)], line = () => { g.beginPath(); q.forEach((m, j) => (j ? g.lineTo(...m) : g.moveTo(...m))); g.stroke(); }, head = k => { g.beginPath(); g.moveTo(3 + k, 0); g.lineTo(-13 - k * .6, -11 - k); g.lineTo(-13 - k * .6, 11 + k); g.closePath(); g.fill(); };
    g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = g.fillStyle = '#3a281e'; line(); g.save(); g.translate(z[0], z[1]); g.rotate(Math.atan2(z[3], z[2])); head(3); g.restore(); g.lineWidth = 6; g.strokeStyle = g.fillStyle = c; line(); g.translate(z[0], z[1]); g.rotate(Math.atan2(z[3], z[2])); head(0); g.restore();
  };
  return {
    get idle() { return !trips.length; }, way([a, b]) { const [x, y] = spot(a); return [[x, y], b >= R.YARD ? [p().yard.x[0], p().yard.y] : p().streets[b].board]; },
    sync() { hold = bad = glow = null; trips = []; sel = -1; step = step.map(() => 0); turn = turn.map(() => 0); }, rush() { trips = []; glow = null; },
    down(x, y) { const o = over(x, y); hold = null; if (!o) { sel = -1; return; } if (sel >= 0) { const b = o.b; if (b >= R.YARD ? sel < R.YARD : (o.board || !o.in || b !== sel) && R.asks(st(), api.s, b) === R.who(st(), api.s, sel)) { const a = sel; sel = -1; return go(a, b); } }
      const a = o.b >= R.YARD ? R.YARD + o.yard : o.board ? -1 : o.b; if (a < 0 || R.who(st(), api.s, a) < 0) { sel = -1; return; } if (a < R.YARD && !o.in) { sel = -1; return; } hold = { a, x, y, X: x, Y: y, go: false }; },
    move(x, y) { if (!hold) return; hold.X = x; hold.Y = y; if (!hold.go && Math.hypot(x - hold.x, y - hold.y) > 14) { hold.go = true; sel = -1; snd.cut('click', { len: .1, vol: .3 }); } },
    up(x, y) { const h = hold; hold = null; if (!h) return; if (!h.go) return tap(h.a); const o = over(x, y); if (!o || (o.b === h.a && o.in) || (o.b >= R.YARD && h.a >= R.YARD)) return; go(h.a, o.b); },
    tick(dt) { let live = !!hold || !!glow || sel >= 0 || trips.length > 0; for (const t of trips) { t.v = Math.min(400, (t.v || 0) + dt * 440); t.d += dt * t.v; } const n = trips.length; trips = trips.filter(t => t.d < t.w.len); if (n > trips.length) live = true; step.forEach((v, i) => { if (v > 0) { step[i] = Math.max(0, v - dt * 2.4); live = true; } if (turn[i] > 0) { turn[i] = Math.max(0, turn[i] - dt * 2.6); live = true; } }); if (bad) { live = true; if ((bad.t -= dt * 1.4) <= 0) bad = null; } return live; },
    async play([a, b]) { go(a, b); await new Promise(r => setTimeout(r, 620)); }, async finale() { while (trips.length) await new Promise(r => setTimeout(r, 30)); }, glow(m) { if (m.back) return api.say(api.word('back'), 3600); glow = m; api.say(api.word('this'), 3200); },
    draw(g, now) {
      const S = st(), s = api.s, q = p(), nt = api.night, night = nt ? .15 : 0, beat = .55 + .45 * Math.sin(now / 200), all = [];
      const on = hold ? hold.a : sel; if (on >= 0) for (const b of goals(on)) dots(g, way(on, b), 22, now, b >= R.YARD ? '#ffd9a0' : '#fff3c4', 1); if (glow) dots(g, way(...glow), 22, now, '#ffd84d', 1); for (const t of trips) dots(g, t.w, t.d + 18, now, '#fff3c4', 1);
      S.in.forEach((r, i) => { const Q = q.streets[i]; for (let j = s.i[i]; j < r.length; j++) { const n = j - s.i[i], e = Math.min(1, step[i]), [x, y] = Q.at(n + e * e * (3 - 2 * e)), top = n === 0 && !step[i]; all.push({ k: r[j], v: view(-Q.dx, -Q.dy), x, y, up: top && (on === i || glow?.[0] === i), bad: top && bad?.a === i, drag: top && hold?.go && on === i }); } });
      s.y.forEach((k, j) => { const a = R.YARD + j; if (k < 0 || trips.some(t => t.b === a)) return; const [x, y] = Y(j); all.push({ k, v: ['f', 1], x, y, up: on === a || glow?.[0] === a, bad: bad?.a === a, drag: hold?.go && on === a }); });
      for (const t of trips) { const [x, y, dx, dy] = along(t.w, t.d); all.push({ k: t.k, v: view(dx, dy), x, y, gone: t.d }); }
      all.sort((a, b) => a.y - b.y); for (const c of all) { car(g, c.k, c.v, c.x, c.y, { night, lift: c.up && !c.drag ? 4 + 2.5 * beat : 0, a: c.drag ? .4 : 1, gone: c.gone }); if (c.bad) halo(g, c.x, c.y, 50, 48, { c: '#e2482c', a: Math.min(1, bad.t * 2) }); }
      // the boards: whose turn it is stands first, on the right, in a light frame
      q.streets.forEach((Q, i) => { const r = S.out[i], n = r.length; if (!n) return; const [x, y] = Q.board, U = Math.min(35, 136 / n), w = 24 + n * U, left = n - s.o[i], e = turn[i], sh = U * e * e; sign(g, 'board', x - w / 2, y - 19, w, 38, nt); const x1 = x + w / 2 - 12 - U / 2;
        if (!left && !e) { g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x - 2, y + 7); g.lineTo(x + 11, y - 8); g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#3f7d2a'; g.stroke(); return; }
        if (left) { g.beginPath(); g.roundRect(x1 - U / 2 + .5, y - 14, U - 1, 28, 6); g.fillStyle = '#ffd84d'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#7a4a12'; g.stroke(); } g.save(); g.beginPath(); g.rect(x - w / 2 + 8, y - 16, w - 16, 32); g.clip(); for (let j = 0; j < left; j++) pic(g, 's' + r[s.o[i] + j], x1 - j * U - sh, y, U * (j ? .86 : .92), null, { a: j ? .92 : 1, night: nt ? .08 : 0 }); g.restore(); });
      if (hold?.go) { const k = R.who(S, s, hold.a); if (k >= 0) car(g, k, ['s', 1], hold.X, hold.Y - 30, { night, s: 1.2, lift: 5 }); }
    }
  };
}
export default { load: loader(MAP, [], ['bg', 'bg2']), rev: 22, wait: 2300, sounds: ['dull', 'scrape', 'click', 'hit'], color: { day: '#e7b98f', night: '#2c3358' }, top: 172, bottom: 750, scene, make };
