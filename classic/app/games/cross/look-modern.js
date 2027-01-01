// The market crossing seen from its roofs. Each street has two lanes: on one the cars wait with their faces to the crossing, and by the other they drive out to the end and are gone. The arrow on a car shows its street. The lamps in the yard are the signals: one burns, the others are still to come.
import * as R from './rules.js'; import MAP from './pieces.js'; import { loader } from '../../engines/lab/4/art.js'; import { art, pic, tint } from '../../engines/ink/2.js'; import { stamp } from './rush-marks.js'; import * as life from '../../engines/life/1.js'; import * as ink from '../../engines/ink/1.js'; import { halo } from '../../engines/ink/3.js'; import { street as sounds_ } from '../../engines/street/1.js';
// the kind of car that lives down each street
const KIND = { 1: [0, 1, 2, 3] }, ENGINE = ['taxi', 'old', 'diesel', 'heavy', 'heavy']; // and the engine it was given
const V = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }, X = 214.8, U = 430 / 1860, P0 = 50, KU = 430 / 1330;
// people keep to the right: seen from the crossing, the lane that leaves is on the right hand, the one that comes on the left
const street = (way, y, board, first, gap, H = 26) => { const [dx, dy] = V[way], rx = -dy * H, ry = dx * H; return { way, y, board, dx, dy, in: [X - rx, y - ry], out: [X + rx, y + ry], first, gap, at(i) { const k = first + i * gap; return [X - rx + dx * k, y - ry + dy * k]; } }; };
// The six places of R62 share one crossing, seen from straight above: the street down from 741 to 1117 of 1860 pixels, the street across from 1195 to 1525 of 2796. Cars wait behind the stop line, twelve units from the kerb.
const YC = P0 + 1360 * U, KX = 43.5, KY = 38.1, CAR = 47, WAIT = 12.4 + CAR / 2;
const PLAN = { 1: { h: 20, streets: [street('N', YC, 0, KY + WAIT, 50.5, 21), street('W', YC, 0, KX + WAIT, 50.5, 18.6), street('E', YC, 0, KX + WAIT, 50.5, 18.6), street('S', YC, 0, KY + WAIT, 50.5, 21)],
  // the signals on the pavement by each street, and the officer
  posts: [[X - 92, YC - 60], [X - 64, YC + 64], [X + 64, YC - 64], [X + 92, YC + 60]], officer: [X + 139, YC - 54] } };
const P = st => PLAN[st.map].streets, LONG = 700;
/** the way of a car as many near points: along its lane, round the corners, and out to the end of its street */
function road(st, a, b) {
  const H = PLAN[st.map].h, p = P(st), A = p[a], B = p[b], L = [A.at(0)], to = (x, y) => L.push([x, y]), y = A.in[1]; let lane = A.dy === 0 ? null : A.in[0]; // lane: the x we drive on when we go up or down
  if (B.y !== A.y) { const l = B.y > A.y ? X - H : X + H; if (lane === null) to(l, y); else if (lane !== l) { to(lane, A.y); to(l, A.y); } lane = l; } // the other crossing: through the passage, down on one side and up on the other
  if (B.dy === 0) { if (lane !== null) to(lane, B.out[1]); else if (y !== B.out[1]) { to(X, y); to(X, B.out[1]); } }
  else if (lane === null) to(B.out[0], y); else if (lane !== B.out[0]) { to(lane, B.y); to(B.out[0], B.y); }
  to(B.out[0] + B.dx * LONG, B.out[1] + B.dy * LONG); const w = smooth(L), e = w.o.findIndex(([x, y]) => x < -40 || x > 470 || y < -10 || y > P0 + 860); if (e > 0) w.len = w.D[e];
  // from where on it is clear of the crossings
  const far = w.o.findIndex((q, i) => i > 3 && ((q[0] - X) * B.dx + (q[1] - B.y) * B.dy) > 88); w.clear = far > 0 ? w.D[far] : w.len; return w;
}
function smooth(L) {
  L = L.map(q => [q[0], q[1]]).filter((q, i, l) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > .5); const o = [L[0]], add = (x, y) => { const q = o[o.length - 1], d = Math.hypot(x - q[0], y - q[1]), n = Math.max(1, Math.ceil(d / 5)); for (let i = 1; i <= n; i++) o.push([q[0] + (x - q[0]) * i / n, q[1] + (y - q[1]) * i / n]); };
  for (let i = 1; i < L.length; i++) { const [x, y] = L[i], q = L[i + 1], w = L[i - 1]; if (!q) { add(x, y); break; } const d0 = Math.hypot(x - w[0], y - w[1]), d1 = Math.hypot(q[0] - x, q[1] - y), r = Math.min(26, d0 / 2, d1 / 2), A = [x + (w[0] - x) * r / d0, y + (w[1] - y) * r / d0], B = [x + (q[0] - x) * r / d1, y + (q[1] - y) * r / d1]; add(...A); for (let t = 1; t <= 6; t++) { const u = t / 6, v = 1 - u; o.push([v * v * A[0] + 2 * u * v * x + u * u * B[0], v * v * A[1] + 2 * u * v * y + u * u * B[1]]); } }
  const D = [0]; for (let i = 1; i < o.length; i++) D.push(D[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); return { o, D, len: D[D.length - 1] };
}
const along = (w, d) => { let i = 1; while (i < w.D.length - 1 && w.D[i] < d) i++; const t = Math.min(1, (d - w.D[i - 1]) / (w.D[i] - w.D[i - 1] || 1)), a = w.o[i - 1], b = w.o[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, b[0] - a[0], b[1] - a[1], i]; };
const view = (dx, dy) => Math.atan2(dy, dx), Q = Math.PI / 2, K_ = CAR / (409 * .42), ART = [1, 0, 3, 2, 'amb'], AMB = 4, INKED = '20,12,8';
// from the middle of a car back to the middle of its roof, where the arrow lies: taxi, red, jeep, small bus
const ROOF = [1.2, 1.5, 1.5, .8, -4.5];
const paint = (g, n, x, y, w, h, r, nt, { a = .16, lift = 0, dim = 1 } = {}) => { for (const [img, d, al] of [[tint(n, 1, INKED), 1, .42], [nt ? tint(n, a, '16,20,66') : art[n], 0, 1]]) { g.save(); g.globalAlpha *= al * dim; g.translate(x + d * (1.8 + lift * .5), y + d * (2.4 + lift) - (d ? 0 : lift)); g.rotate(r); g.drawImage(img, -w / 2, -h / 2, w, h); g.restore(); } };
function car(g, k, h, x, y, { night = 0, lift = 0, lamp = 0 } = {}) { const n = k === AMB ? 'amb' : ART[k] === 2 ? life.van(here) : 'c' + ART[k], i = art[n]; if (lamp) return ink.glow(g, x + Math.cos(h) * 33, y + Math.sin(h) * 33, 22, .42); paint(g, n, x, y, i.width * K_, i.height * K_, h + Q, night, { lift }); }
/** which way a car turns: ahead, to its right, to its left */
const bends = (h, b) => { const d = Math.atan2(Math.sin(b - h), Math.cos(b - h)); return Math.abs(d) < .5 ? 0 : d > 0 ? 1 : -1; };
/** the picture at its own shape, as wide as the screen. On a short glass, where it is narrower, its mirror at the sides sinks into the colour of the page */
function place(g, b, nt, day, night) {
  const i = art.place, c = nt ? night : day, H = 430 * 2796 / 1860; g.fillStyle = `rgb(${c})`; g.fillRect(b.x, b.y, b.w, b.h); g.save(); g.beginPath(); g.rect(b.x, P0, b.w, H * 2); g.clip();
  for (let u = Math.floor(b.x / 430); u * 430 < b.x + b.w; u++) { const X = u & 1; g.save(); g.translate((u + (X ? 1 : 0)) * 430, P0); g.scale(X ? -1 : 1, 1); g.drawImage(i, 0, 0, 430.3, H + .3); g.translate(0, H * 2); g.scale(1, -1); g.drawImage(i, 0, 0, 430.3, H + .3); g.restore(); }
  const fade = (x0, y0, x1, y1, x, y, w, h) => { if (w <= 0 || h <= 0) return; const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(${c},.35)`); q.addColorStop(1, `rgba(${c},.97)`); g.fillStyle = q; g.fillRect(x, y, w, h); }, R = b.x + b.w; fade(0, 0, -50, 0, b.x, P0, -b.x, H * 2); fade(430, 0, 480, 0, 430, P0, R - 430, H * 2); g.restore();
  g.fillStyle = nt ? 'rgba(255,214,140,.55)' : 'rgba(58,40,30,.75)'; g.fillRect(b.x, P0 - 1, b.w, 2);
}
/** what is painted on the road: where people cross, where cars stop, and the line between the two lanes */
function roads(g, nt) {
  const put = (n, x, y, w, h, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.drawImage(art[n], -w / 2, -h / 2, w, h); g.restore(); }; g.save(); g.globalAlpha = nt ? .5 : .88;
  for (const e of [-1, 1]) { put('zv', X, YC + e * (KY + 4.6), 88, 10.2); put('zh', X + e * (KX + 4.6), YC, 77, 10.2, Q); put('stop', X + e * 21.4, YC + e * (KY + 11), 41, 2.7); put('stop', X + e * (KX + 11), YC - e * 18.8, 36, 2.7, Q); }
  g.globalAlpha *= .8; for (let d = 24; d < 600; d += 19) for (const e of [-1, 1]) { put('dash', X, YC + e * (KY + d), 11, 1.8, Q); put('dash', X + e * (KX + d), YC, 11, 1.8); } g.restore();
}
function scene(g, b, api) {
  const nt = api.night, p = PLAN[1]; place(g, b, nt, '196,138,92', '45,48,104'); g.save(); g.beginPath(); g.rect(b.x, P0, b.w, 1290); g.clip(); roads(g, nt); for (const [x, y] of p.posts) paint(g, 'sig', x, y, SW, SH, 0, nt, { a: .28 }); g.restore();
}
/** a glass is lit green when the first car of its street may go at no cost, red when it takes a signal, and none when the street is empty */
const SW = 15, SH = SW * 320 / 190;
function posts(g, plan, nt, can) { plan.posts.forEach(([x, y], i) => { if (!can[i]) return; const on = can[i] === 'go', X_ = x + SW * (96 / 190 - .5), y_ = y - SH / 2 + SH * (on ? 225 : 95) / 320, c = on ? '#7dff6a' : '#ff5a3c'; ink.glow(g, X_, y_, 14, .5, c); g.beginPath(); g.arc(X_, y_, 4.1, 0, 7); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(X_ - 1.1, y_ - 1.2, 1.1, 0, 7); g.fillStyle = '#ffffffcc'; g.fill(); }); }
/** what the first car of a street may do now, told by a colour, a shape and a sign: a green round with a tick goes at once; a red eight-sided one takes a signal; crossed, it cannot go */
const GO = '#2f9e3f', PAY = '#d23a26';
function badge(g, x, y, kind, r = 14, beat = 0) {
  g.save(); g.translate(x, y); if (beat) { g.beginPath(); g.arc(0, 0, r + 4 + beat * 7, 0, 7); g.lineWidth = 3; g.strokeStyle = `rgba(125,255,106,${.85 * (1 - beat)})`; g.stroke(); }
  g.beginPath(); if (kind === 'go') g.arc(0, 0, r, 0, 7); else for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08); } g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 6.5; g.strokeStyle = '#2a1a12'; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#fff6e0'; g.stroke(); g.fillStyle = kind === 'go' ? GO : PAY; g.fill();
  g.lineCap = 'round'; g.lineWidth = r * .27; g.strokeStyle = '#fff'; g.beginPath(); if (kind === 'go') { g.moveTo(-r * .45, r * .04); g.lineTo(-r * .1, r * .38); g.lineTo(r * .48, -r * .36); g.stroke(); } else if (kind === 'no') { g.moveTo(-r * .38, -r * .38); g.lineTo(r * .38, r * .38); g.moveTo(r * .38, -r * .38); g.lineTo(-r * .38, r * .38); g.stroke(); } else { g.moveTo(-r * .62, 0); g.lineTo(-r * .12, 0); g.moveTo(r * .2, -r * .22); g.lineTo(r * .42, -r * .42); g.lineTo(r * .42, r * .42); g.stroke(); }
  g.restore();
}
/** where the way of a new car meets the way of one that went in this signal */
function meet(st, s, i) {
  const [a0, b] = R.cars(st, s, i).find(c => s.g.some(w => R.touch(st, w, c))) || [i, R.exit(st, s, i)]; i = a0; const way = s.g.find(w => w[0] === i) || s.g.find(w => w[1] !== b && R.touch(st, w, [i, b])) || s.g.find(w => R.touch(st, w, [i, b])); if (!way) return null; const p = P(st), why = way[0] === i ? 'street' : way[1] === b ? 'out' : 'way'; if (why === 'street') return { why, way, at: p[i].at(0) };
  if (why === 'out') { const q = p[b]; return { why, way, at: [q.out[0] + q.dx * 60, q.out[1] + q.dy * 60] }; } const A = road(st, i, b).o, B = road(st, ...way).o; let m = [1e9]; for (const u of A) { if (Math.hypot(u[0] - X, u[1] - YC) > 70) continue; for (const v of B) { const d = Math.hypot(u[0] - v[0], u[1] - v[1]); if (d < m[0] - .5) m = [d, (u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; } } return { why, way, at: [m[1], m[2]] };
}
/** the ribbon of a wedding: a band across the bonnet and a bow on it, drawn with a pen and filled by hand, a little uneven */
const KNOT = [['#f27aa6', '#b83a6c'], ['#57cfc2', '#1f7f78']];
function ribbon(g, { x, y, v, knot }, lift, nt) {
  const [c, d] = KNOT[knot]; g.save(); g.translate(x, y - lift); g.rotate(v + Q); g.globalAlpha *= nt ? .93 : 1; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#2a1a12'; g.lineWidth = .9; g.fillStyle = c;
  g.beginPath(); g.moveTo(-8.6, -20.5); g.quadraticCurveTo(-4.6, -14.6, -.7, -12.4); g.lineTo(.9, -12.6); g.quadraticCurveTo(5, -15, 8.5, -20.8); g.lineTo(9.5, -17.6); g.quadraticCurveTo(5.4, -11.6, .8, -9.4); g.lineTo(-.9, -9.5); g.quadraticCurveTo(-5.6, -11.9, -9.6, -17.4); g.closePath(); g.fill(); g.stroke();
  for (const e of [-1, 1]) { g.beginPath(); g.moveTo(0, -11); g.bezierCurveTo(e * 2.6, -16.4, e * 8.4, -15.8, e * 7.6, -11.2); g.bezierCurveTo(e * 7.2, -7.4, e * 2.8, -7.6, 0, -11); g.fillStyle = c; g.fill(); g.stroke(); g.beginPath(); g.moveTo(e * 1.6, -11.2); g.quadraticCurveTo(e * 4.4, -13, e * 6.1, -11.3); g.strokeStyle = d; g.lineWidth = 1.1; g.stroke(); g.strokeStyle = '#2a1a12'; g.lineWidth = .9; }
  g.beginPath(); g.ellipse(0, -11, 2.1, 2.3, .2, 0, 7); g.fillStyle = d; g.fill(); g.stroke(); g.restore();
}
/** how many signals the ambulance may still wait, this one counted */
function count(g, x, y, n, last, beat) { g.save(); g.beginPath(); g.arc(x, y, 10.5 + (last ? 1.5 * beat : 0), 0, 7); g.fillStyle = last ? '#d23a26' : '#fff6e0'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#2a1a12'; g.stroke(); ink.text(g, String(n), x, y + .5, 14, last ? '#fff' : '#2a1a12'); g.restore(); }
/** a hand that points at what is to be touched */
function hand(g, x, y, t) { const k = 1 - .14 * Math.max(0, Math.sin(t)); g.save(); g.translate(x + 5 * (1 - k) * 7, y + 5 * (1 - k) * 7); g.rotate(-.42); g.scale(k * 1.15, k * 1.15); g.beginPath(); g.moveTo(-4.5, 3); g.arcTo(-4.5, -3, 0, -3, 4.5); g.arcTo(4.5, -3, 4.5, 3, 4.5); g.lineTo(4.5, 17); g.quadraticCurveTo(9, 13.5, 11, 17.5); g.quadraticCurveTo(15.5, 15, 17, 19.5); g.quadraticCurveTo(22, 18, 22, 24); g.lineTo(22, 32); g.quadraticCurveTo(21, 44, 10, 45); g.lineTo(3, 45); g.quadraticCurveTo(-3, 44, -7, 37); g.lineTo(-13.5, 27); g.quadraticCurveTo(-14.5, 21, -9, 22); g.lineTo(-4.5, 26); g.closePath(); g.fillStyle = '#fff6e0'; g.fill(); g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = '#2a1a12'; g.stroke(); g.restore(); }
function make(api) {
  const { snd } = api, road_snd = snd.road, beat_ = life.pulse(api.wake); let turn_ = 0, hold = -1, trips = [], bad = null, glow = -1, step = [0, 0, 0, 0, 0, 0], flash = 0, clash = null, tie = null, nudge = 0, L = null;
  // what a car is: the ambulance has its own picture, two of a wedding wear ribbons of one colour
  const kind = (i, j, b) => (st().amb?.[0] === i && st().amb[1] === j ? AMB : KIND[st().map][b]), knot = (i, j) => (st().pair ? st().pair.findIndex(q => q.some(c => c[0] === i && c[1] === j)) : -1);
  const st = () => api.st, p = () => P(st()), waits = i => trips.filter(t => t.a === i && t.d < 0).length;
  // what each street may do now
  const can = i => (R.exit(st(), api.s, i) < 0 ? null : R.why(st(), api.s, i) ? 'no' : R.joins(st(), api.s, i) ? 'go' : 'pay');
  const spot = i => { const q = p()[i], [x, y] = q.at(waits(i)); return q.dx ? [x - q.dx * -14, y + (y > q.y ? 33 : -33)] : [x + (x > X ? 35 : -35), y]; };
  // the lesson: a green car, another that goes with it, and one that takes a signal, so chosen that the stage can still be won
  const steps = () => { const S = st(), f = R.fresh(S), I = S.in.map((_, i) => i), ok = s => s.n + R.best(S, s).v <= S.max; for (const a of I) { const x = R.apply(S, f, a); if (!ok(x)) continue; for (const b of I) { if (R.exit(S, x, b) < 0 || !R.joins(S, x, b)) continue; const y = R.apply(S, x, b); if (!ok(y)) continue; for (const c of I) if (R.exit(S, y, c) >= 0 && !R.joins(S, y, c) && meet(S, y, c).why === 'way' && ok(R.apply(S, y, c))) return [a, b, c]; } } return null; };
  const teach = () => { const k = L.k; api.coach(k === 0 ? api.word('one') : k === 1 ? api.word('two') : k === 2 ? api.word('three') : api.word('four', st().max - api.s.n), k > 2 ? api.word('play') : undefined); };
  const over = (x, y) => { let b = -1; for (let i = 0; i < p().length; i++) if (R.exit(st(), api.s, i) >= 0) { const [u, v] = spot(i); if (Math.hypot(u - x, v - y) < 21) return i; } p().forEach((q, i) => { const lx = x - X, ly = y - q.y, f = lx * q.dx + ly * q.dy, side = Math.abs(lx * q.dy + ly * q.dx), lane = q.dx ? y - q.in[1] : x - q.in[0]; if (f > 54 && side < 46 && Math.abs(lane) < 27 && y > P0) b = i; }); return b; };
  const go = i => {
    const s = api.s, b = R.exit(st(), s, i); if (b < 0) return; if (!R.can(st(), s, i)) { const no = R.why(st(), s, i); bad = { i, t: 1 }; if (no === 'mate') tie = { i, t: 1 }; else { const m = meet(st(), s, i); clash = m && { ...m, i, b, t: 1 }; } snd.cut('dull', { len: .2, vol: .45, rate: .7 }); road_snd?.shot('horn-' + ENGINE[KIND[st().map][b]], { vol: .32, at: .12 }); api.say(api.word(no), 3600); return api.wake(); }
    const joins = R.joins(st(), s, i), m = joins ? null : meet(st(), s, i); clash = m && { ...m, i, b, t: 1 }; for (const [a, to] of R.cars(st(), s, i)) trips.push({ a, b: to, k: kind(a, s.p[a], to), w: road(st(), a, to), d: -.01, n: s.n + (joins ? 0 : 1), knot: knot(a, s.p[a]) }); if (!joins) { flash = 1; snd.cut('click', { len: .14, vol: .45, rate: .8 }); }
    glow = -1; snd.tone([523, 587, 659, 784][Math.min(3, joins ? s.g.length : 0)], .28, .07); api.commit(R.apply(st(), s, i)); nudge = 1; if (L) { L.k++; teach(); } else if (!api.busy) { const now = st().in.map((_, j) => can(j)).filter(Boolean); if (now.length && now.every(c => c === 'no')) api.say(api.word('stuck'), 5200); else if (m) api.say(api.word('spent', m.why, st().max - api.s.n), 5200); else if (now.length && !now.includes('go')) api.say(api.word('none'), 4200); } api.wake();
  };
  // the arrow that shows where a car goes: one whole line, its head always in sight before the car
  const dots = (g, w, d, now, c, al = 1) => {
    const end = Math.min(w.clear === undefined ? w.len : Math.max(w.clear + 62, d + 46), w.D[w.D.length - 1]), a = along(w, Math.max(0, d)), z = along(w, end); if (end - d < 16) return;
    const q = [[a[0], a[1]], ...w.o.filter((_, j) => w.D[j] > d + 1 && w.D[j] < end - 9)], line = () => { g.beginPath(); q.forEach((m, j) => (j ? g.lineTo(...m) : g.moveTo(...m))); g.stroke(); }, head = k => { g.beginPath(); g.moveTo(3 + k, 0); g.lineTo(-13 - k * .6, -11 - k); g.lineTo(-13 - k * .6, 11 + k); g.closePath(); g.fill(); };
    g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = g.fillStyle = '#3a281e'; line(); g.save(); g.translate(z[0], z[1]); g.rotate(Math.atan2(z[3], z[2])); head(3); g.restore(); g.lineWidth = 6; g.strokeStyle = g.fillStyle = c; line(); g.translate(z[0], z[1]); g.rotate(Math.atan2(z[3], z[2])); head(0); g.restore();
  };
  const trace = (g, w) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.beginPath(); w.o.forEach((m, j) => { if (w.D[j] < 30 || w.D[j] > w.len) return; g.lineTo(...m); }); g.lineWidth = 24; g.strokeStyle = api.night ? 'rgba(96,206,130,.2)' : 'rgba(64,150,72,.26)'; g.stroke(); g.restore(); };
  return {
    get idle() { return !trips.length; }, way(i) { return [p()[i].at(0), p()[i].at(0)]; }, sync() { hold = glow = -1; bad = tie = null; trips = []; step = step.map(() => 0); flash = 0; clash = L = null; nudge = 1; }, calm() { L = null; nudge = 1; }, lesson() { const w = steps(); if (!w) return api.taught(); L = { want: w, k: 0 }; teach(); }, rush() { glow = -1; },
    down(x, y) { const i = over(x, y); if (L && (L.k > 2 || i !== L.want[L.k] || trips.length)) return; hold = i >= 0 && R.exit(st(), api.s, i) >= 0 ? i : -1; }, move(x, y) { if (hold >= 0 && over(x, y) !== hold) hold = -1; }, up() { const i = hold; hold = -1; if (i >= 0) go(i); },
    tick(dt) {
      let live = hold >= 0 || glow >= 0 || trips.length > 0 || !!L; if (nudge > 0) { live = true; nudge = Math.max(0, nudge - dt / 3.4); } if (tie) { live = true; if ((tie.t -= dt / 3.2) <= 0) tie = null; } if (clash) { live = true; if ((clash.t -= dt / 3.2) <= 0) clash = null; }
      // a car of a later signal waits until those before it are clear of the crossings, and one behind another until that one has left
      for (const t of trips) { if (t.d >= 0) { t.v = Math.min(390, (t.v || 0) + dt * 420); t.d += dt * t.v; continue; } if (!trips.some(q => q !== t && (q.n < t.n || (q.a === t.a && trips.indexOf(q) < trips.indexOf(t))) && q.d < q.w.clear)) { t.d = 0; step[t.a] = 1.7; road_snd?.shot(ENGINE[t.k] + '-go', { vol: .8, rate: .97 + .06 * Math.random() }); } }
      trips = trips.filter(t => t.d < t.w.len); step.forEach((v, i) => { if (v > 0) { step[i] = Math.max(0, v - dt * 2.2); live = true; if (v > .42 && step[i] <= .42 && (R.exit(st(), api.s, i) >= 0 || waits(i))) road_snd?.shot('brake' + (1 + (turn_++ & 1)), { vol: .16 }); } }); if (road_snd) { const near = trips.filter(t => t.d < 0).map(t => t.k), up = hold >= 0 ? R.exit(st(), api.s, hold) : -1; if (up >= 0) near.push(KIND[st().map][up]); ENGINE.slice(0, 4).forEach((n, k) => road_snd.run(n + '-idle', near.includes(k) ? .4 / Math.sqrt(new Set(near).size) : 0)); } if (flash > 0) { flash = Math.max(0, flash - dt * 1.6); live = true; } if (bad) { live = true; if ((bad.t -= dt * 1.4) <= 0) bad = null; } return beat_(Math.min(life.rest(life.CROSS[here], performance.now(), { night: api.night, still: api.calm.matches }), life.sky_(performance.now(), { night: api.night, still: api.calm.matches }))) || live;
    },
    async play(i) { go(i); await new Promise(r => setTimeout(r, 640)); }, async finale() { while (trips.length) await new Promise(r => setTimeout(r, 30)); }, glow(m) { if (m.back) return api.say(api.word('back'), 3600); glow = m; api.say(api.word('this'), 3200); },
    draw(g, now) {
      const S = st(), s = api.s, q = p(), nt = api.night, night = nt ? .15 : 0, beat = .55 + .45 * Math.sin(now / 200), all = [], K = KIND[S.map], dir = b => [q[b].dx, q[b].dy];
      g.save(); g.beginPath(); g.rect(-400, P0, 1230, 1290); g.clip();
      g.save(); g.translate(0, P0); life.draw(g, life.CROSS[here], now, { night: nt, still: api.calm.matches }); g.restore(); life.officer(g, api.over ? 'salute' : flash > 0 ? 'raise' : 'stand', ...PLAN[1].officer, 29.4, nt);
      // the green ways of this signal; a new car is shown its way, red where it would cut one of them
      for (const [a, b] of s.g) trace(g, road(S, a, b)); const on = hold >= 0 ? hold : glow; if (on >= 0 && R.exit(S, s, on) >= 0) for (const [a, b] of R.cars(S, s, on)) dots(g, road(S, a, b), 22, now, R.joins(S, s, on) ? '#c9f2b0' : '#ff8d6e'); for (const t of trips) dots(g, t.w, Math.max(0, t.d) + 18, now, '#fff3c4');
      const show = clash || (on >= 0 && R.exit(S, s, on) >= 0 && !R.joins(S, s, on) && R.mate(S, s, on) !== -2 ? { ...meet(S, s, on), i: on, t: .5 } : null); const cut = (m, a) => { if (m.why === 'street') return; g.save(); g.globalAlpha = a; g.lineCap = g.lineJoin = 'round'; const w = road(S, ...m.way); for (const [t, c] of [[9, '#2a1a12'], [5, '#ff5a3c']]) { g.beginPath(); w.o.forEach((m, j) => { if (w.D[j] > 24 && w.D[j] < Math.min(w.len, w.clear + 30)) g.lineTo(...m); }); g.lineWidth = t; g.strokeStyle = c; g.setLineDash([12, 11]); g.stroke(); } g.restore(); }, cross = ({ why, at: [x, y] }, a) => { if (why === 'street') return; g.save(); g.globalAlpha = a; g.lineCap = 'round'; for (const [t, c] of [[11, '#2a1a12'], [6.5, '#ff5a3c']]) { g.beginPath(); g.moveTo(x - 10, y - 10); g.lineTo(x + 10, y + 10); g.moveTo(x + 10, y - 10); g.lineTo(x - 10, y + 10); g.lineWidth = t; g.strokeStyle = c; g.stroke(); } g.restore(); }; if (show) cut(show, Math.min(1, show.t * 4));
      const later = {}; for (const t of trips) if (t.d < 0) { const n = later[t.a] = (later[t.a] ?? -1) + 1, Q = q[t.a], e = Math.min(1, step[t.a]), [x, y] = Q.at(n + e * e * (3 - 2 * e)); all.push({ k: t.k, b: t.b, v: view(-Q.dx, -Q.dy), x, y, knot: t.knot }); } else { const [x, y, dx, dy] = along(t.w, t.d); all.push({ k: t.k, b: t.b, v: view(dx, dy), x, y, gone: t.d, out: 1, knot: t.knot }); }
      S.in.forEach((r, i) => { const Q = q[i], e = Math.min(1, step[i]), w = waits(i); for (let j = s.p[i]; j < r.length; j++) { const n = j - s.p[i] + w, z = e * e * (3 - 2 * e), [x, y] = Q.at(n + z), first = j === s.p[i]; all.push({ k: kind(i, j, r[j]), knot: knot(i, j), due: S.amb?.[0] === i && S.amb[1] === j ? S.amb[2] - s.n + 1 : 0, b: r[j], v: view(-Q.dx, -Q.dy), x, y, gone: -z * Q.gap, up: first && on >= 0 && (on === i || R.mate(S, s, on) === i), bad: first && bad?.i === i, first }); } });
      all.sort((a, b) => a.y - b.y); if (nt) for (const c of all) car(g, c.k, c.v, c.x, c.y, { lamp: 1 }); for (const c of all) { const lift = c.up ? 3 + 2 * beat : 0; car(g, c.k, c.v, c.x, c.y, { night, lift }); if (c.knot >= 0) ribbon(g, c, lift, nt); const top = ROOF[c.k], to = Math.atan2(dir(c.b)[1], dir(c.b)[0]), t = c.gone > 0 && c.out ? null : bends(c.v, to); stamp(g, c.x - Math.cos(c.v) * top, c.y - lift - Math.sin(c.v) * top, t === null ? to : c.v, t || 0, c.first ? 'turn' : 'still', c.first ? 6 : 5.3); if (c.bad) halo(g, c.x, c.y, 50, 50, { c: '#e2482c', a: Math.min(1, bad.t * 2) }); }
      if (tie) { const o = S.pair.find(w => w.some(c => c[0] === tie.i && c[1] === s.p[tie.i])); if (o) { const at = ([a, j]) => q[a].at(j - s.p[a]), [A, B] = o.map(at); g.save(); g.globalAlpha = Math.min(1, tie.t * 4); g.lineCap = 'round'; for (const [w, c] of [[8, '#2a1a12'], [4.4, KNOT[S.pair.indexOf(o)][0]]]) { g.beginPath(); g.moveTo(...A); g.quadraticCurveTo((A[0] + B[0]) / 2 + (A[1] - B[1]) * .18, (A[1] + B[1]) / 2 + (B[0] - A[0]) * .18, ...B); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.restore(); } }
      for (const c of all) if (c.due > 0) count(g, c.x + 17, c.y - 19, c.due, c.due === 1, beat);
      const may = S.in.map((_, i) => can(i));
      if (L && L.k < 3 && !trips.length) { const [x, y] = q[L.want[L.k]].at(0); g.beginPath(); g.rect(-400, P0, 1230, 1290); g.moveTo(x + 47, y); g.arc(x, y, 47, 0, 7, true); g.fillStyle = 'rgba(20,10,8,.42)'; g.fill('evenodd'); const i = L.want[L.k]; if (L.k === 2) cut(meet(S, s, i), 1); dots(g, road(S, i, R.exit(S, s, i)), 30, now, L.k < 2 ? '#c9f2b0' : '#ff8d6e'); if (L.k === 2) cross(meet(S, s, i), 1); }
      g.restore(); posts(g, PLAN[1], nt, may);
      may.forEach((c, i) => { if (!c || (L && L.k < 3 && (i !== L.want[L.k] || trips.length))) return; const [x, y] = spot(i); badge(g, x, y, c, 14, c === 'go' && !api.over && !api.calm.matches && nudge ? (now / 1100) % 1 : 0); });
      g.save(); g.beginPath(); g.rect(-400, P0, 1230, 1290); g.clip(); life.flock(g, now, { x: 0, y: P0, w: 430, h: api.foot - P0 }, { night: nt, still: api.calm.matches }); g.restore();
      if (show) cross(show, Math.min(1, show.t * 4));
      if (L && L.k < 3 && !trips.length) { const [x, y] = q[L.want[L.k]].at(0); halo(g, x, y, q[L.want[L.k]].dx ? 62 : 42, q[L.want[L.k]].dx ? 42 : 62, { a: .6 + .4 * Math.sin(now / 200) }); hand(g, x + 9, y + 9, now / 260); }
    },
    gauge(g, now, w) {
      // the signals, from the right: spent, burning, still to come; after them how many are left, this one not counted
      const S = st(), s = api.s, n = S.max, z = Math.min(33, (w - 34) / n - 2.5), step_ = Math.min(z + 7, (w - 34) / n), Y = 22, more = n - s.n; for (let i = 1; i <= n; i++) { const x = w - z / 2 - 3 - (i - 1) * step_, cur = i === s.n, d = z * (cur ? 1.08 + flash * .25 : 1); if (cur) ink.glow(g, x, Y, z, .55, '#a8ff7a'); pic(g, i < s.n ? 'off' : cur ? 'on' : 'next', x, Y, d); if (cur) { g.beginPath(); g.arc(x, Y, d / 2 + 1, 0, 7); g.lineWidth = 2.4; g.strokeStyle = '#d9ffa8'; g.stroke(); } if (i < s.n) { const q = z * .22; g.beginPath(); g.moveTo(x - q, Y - q); g.lineTo(x + q, Y + q); g.moveTo(x + q, Y - q); g.lineTo(x - q, Y + q); g.lineWidth = 2.6; g.strokeStyle = '#1d1512'; g.stroke(); } }
      ink.text(g, String(more), w - 6 - n * step_ - 13, Y + .5, 21, more ? '#fff6e0' : '#ffb09a', '#2a1a12');
    }
  };
}
// a place's picture comes when the place is opened and leaves with it
const small = loader(MAP, [], []), bring = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(src)); i.src = src; }); let turn = 0, here = 1;
const load = async (night, st) => { const n = ++turn, [, i] = await Promise.all([small(night), bring(`parts/p${st.place || 1}/art/p${st.place || 1}_${night ? 'night' : 'day'}.webp`), life.load(), art.amb || bring('art/amb.webp').then(a => { art.amb = a; })]); if (n === turn) { art.place = i; here = st.place || 1; } };
export default { load, place: st => st.place || 1, rev: 42, wait: 2500, lesson: 1, sounds: ['dull', 'click'], road: () => sounds_(['taxi', 'old', 'diesel', 'heavy'].flatMap(n => [n + '-go', n + '-idle', 'horn-' + n]).concat('brake1', 'brake2')), color: { day: '#c48a5c', night: '#2d3068' }, high: true, top: P0, bottom: P0 + 606, scene, make };
