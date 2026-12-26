// A place to walk in. The player touches the ground and the hero goes there; he touches a thing, the hero goes to it and only then learns what it is. Nothing is told from afar and nothing is taken by itself.
// stairs: [{ poly, x: [x0, x1], rows, rise }]: a row for every tread from the ground below to the ground above, its height in the picture at x0 and at x1; rise: how high one step is. leg: how long the legs are
//   const p = place({ el, data, state, night, snd, say, onSpot, onBag })
// data: { w, land, blocks, size(y), from: [x, y], spots, draw(g, api) }: land and blocks as ground.js reads them, size how tall a body looks when it stands so low in the picture        a spot: { id, box: [x, y, w, h], stand: [x, y], when(state) }
// show: [top, bottom], how much of the 760 of a painting fills the glass; the eye follows the hero to the sides, and can come close to one thing: near(x, y). push(x, y) moves her by a stick, -1 to 1 each way
import { clamp } from '../../engines/lab/3/kit.js'; import { free, ways, in1 } from './ground.js';
const HIGH = 760;
// One round of a leg, u from 0 to 1. It lands, stands DOWN of the round while the body passes over it, and swings the rest. SOLE: the slope of the foot: heel first, flat, up on the toes
const DOWN = .57, frac = v => v - Math.floor(v), ease = t => t * t * (3 - 2 * t), curve = (P, u) => { let i = 1; while (i < P.length - 1 && P[i][0] < u) i++; const [a, x] = P[i - 1], [b, y] = P[i]; return x + (y - x) * ease(clamp((u - a) / (b - a), 0, 1)); };
const SOLE = [[0, -.26], [.09, 0], [.36, 0], [.57, .62], [.7, .4], [.88, -.12], [1, -.26]], UP = [[0, 0], [.4, 0], [.57, .5], [.72, .35], [.9, -.06], [1, 0]], BELOW = [[0, .3], [.1, 0], [.4, 0], [.57, .42], [.75, .1], [.92, .3], [1, .3]];
export function place({ cv, data, state, isNight, snd, onSpot, calm }) {
  const g = cv.getContext('2d'); let raf = 0, last = 0, off = true, k = 1, sc = 1, cam = 0, zoom = 0, aim = null, down = null, ring = null, gaze = null, T = 0;
  const A = { x: data.from[0], y: data.from[1], tx: null, ty: null, face: 1, dir: .75, spin: 0, vx: 0, vy: 0, lean: 0, hair: 0, hairV: 0, rest: 0, stride: data.stride[0], leg: data.leg[0], drop: 0, dropV: 0, slope: 0, step: 0, go: 0 }, B = { x: data.mate[0], y: data.mate[1], face: 1, dir: .75, spin: 0, vx: 0, vy: 0, lean: 0, hair: 0, hairV: 0, rest: 0, stride: data.stride[1], leg: data.leg[1], drop: 0, dropV: 0, slope: 0, step: 0, go: 0 }, route = ways(data); let goal = null, busy = false, path = [], trail = [[B.x, B.y], [A.x, A.y]], oy = 0, vh = HIGH;
  const seen = s => !s.when || s.when(state), size = data.size, wide = () => innerWidth / sc;
  const fit = () => { k = Math.min(3, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; const [a, b] = data.show; sc = Math.max(innerHeight / (b - a), innerWidth / data.w); vh = innerHeight / sc; oy = vh - b; look(true); wake(); };
  const want = () => clamp((gaze ?? A.x) - wide() / 2, 0, Math.max(0, data.w - wide())), look = now => { cam = now ? want() : cam + (want() - cam) * (gaze === null ? .09 : .05); };
  const wake = () => { if (!raf && !off) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  let aimed = null, stall = 0, seenAt = [0, 0], loose = 0, stick = [0, 0]; const walk = (x, y, then = null, exact = false) => { aimed = [x, y, exact]; path = route(A.x, A.y, x, y, exact); [A.tx, A.ty] = path.shift() || [A.x, A.y]; goal = then; wake(); };
  // Bodies have weight. A walk is a speed that is pushed (GRIP) and a body that turns after it: to go the other way she must first stop. Up and down a picture the ground passes more slowly (DEEP)
  const DEEP = 1.5, GRIP = 560, TAU = Math.PI * 2, bend = (a, b) => ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
  // stairs: how many steps up a point is, and the tread under it
  const row = (t, k, x) => t.rows[k][0] + (t.rows[k][1] - t.rows[k][0]) * (x - t.x[0]) / (t.x[1] - t.x[0]), on = (x, y) => (data.stairs || []).find(t => in1(t.poly, x, y)) || null;
  const steps = (t, x, y) => { const n = t.rows.length - 1; if (y >= row(t, 0, x)) return 0; for (let k = 0; k < n; k++) { const a = row(t, k, x), b = row(t, k + 1, x); if (y >= b) return k + (a - y) / (a - b); } return n; };
  // Feet are set down on the ground and stay there: the body goes over them. gy: where the foot is on flat ground, H: how high the ground is under it
  const FEET = ['N', 'F'], still = o => ({ x: o.x, gy: o.y, H: 0, k: 0, t: null, c: 0, q: 0, air: false, lift: 0 }); for (const o of [A, B]) o.foot = { N: still(o), F: still(o) };
  const lay = (o, x, y, s, way) => { const t = o.st || on(x, y); if (!t) return { x, gy: y, H: 0, k: 0, t }; const n = t.rows.length - 1, other = o.foot[s === 'N' ? 'F' : 'N']; let k = Math.round(steps(t, x, y)); if (way > 0 && other.t === t) k = Math.max(k, Math.min(n, other.k + 1)); if (way < 0 && other.t === t) k = Math.min(k, Math.max(0, other.k - 1)); if (Math.abs(k - other.k) > 2 && other.t === t) k = other.k + Math.sign(k - other.k) * 2; const H = k * t.rise, flat = k === 0 && y > row(t, 0, x) || k === n && y < row(t, n, x) ? y : row(t, k, x); return { x, gy: flat + H, H, k, t }; };
  const tread = (o, dt) => {
    const z = size(o.y), v = Math.hypot(o.vx, o.vy), moving = v > 9, half = o.stride * z * Math.max(.45, o.go), dx = v ? o.vx / v : 0, dy = v ? o.vy / v : 0; o.st = on(o.x, o.y) || (o.foot.N.t && in1(o.foot.N.t.near, o.x, o.y) ? o.foot.N.t : o.foot.F.t && in1(o.foot.F.t.near, o.x, o.y) ? o.foot.F.t : null);
    const sb = o.st ? steps(o.st, o.x, o.y) : 0, rise = o.st ? o.st.rise : 0, Hb = sb * rise, gb = o.y + Hb, way = o.st && moving && Math.abs(dy) > .3 && sb > .02 && sb < o.st.rows.length - 1.02 || o.st && moving && Math.abs(dy) > .3 && (sb <= .02 ? dy < 0 : dy > 0) ? -Math.sign(dy) : 0; o.slope += (way - o.slope) * Math.min(1, dt * 7);
    if (moving && !o.gait) { o.gait = true; const far = s => (o.foot[s].x - o.x) * dx + (o.foot[s].gy - gb) * DEEP * dy, s = Math.abs(far('N') - far('F')) > 2 ? far('N') < far('F') ? 'N' : 'F' : o.led === 'N' ? 'F' : 'N'; o.led = s; o.step = Math.floor(o.step / 2) * 2 + (s === 'N' ? 2 * (DOWN + .25) : 2 * (DOWN - .25)); } if (!moving) o.gait = false;
    for (const s of FEET) {
      const f = o.foot[s], u = frac(o.step / 2 + (s === 'N' ? -.25 : .25)); let c = 0; if (f.t !== o.st) { if (o.st && !f.t) { const k = steps(o.st, f.x, f.gy) < o.st.rows.length / 2 ? 0 : o.st.rows.length - 1; f.t = o.st; f.k = k; f.H = k * rise; f.gy += f.H; } else if (!o.st) { f.gy -= f.H; f.H = 0; f.k = 0; f.t = null; } }
      const land = () => { f.air = false; f.lift = 0; f.q = 0; if (f.to) Object.assign(f, f.to); if (o.go > .25) { o.dropV += 16 * o.go; if (o === A) snd.cut('dull', { len: .08, vol: .05 + .09 * o.go, rate: (f.t ? 1.75 : 1.45) + Math.random() * .3 }); } };
      if (moving && u >= DOWN) {
        if (!f.air) { f.air = true; f.from = { x: f.x, gy: f.gy, H: f.H }; } const q = f.q = (u - DOWN) / (1 - DOWN), ahead = (1 - u) * 2 * half + DOWN * half * .96; let tx = o.x + dx * ahead, ty = o.y + dy * ahead / DEEP; if (!free(data, tx, ty)) { tx = o.x + dx * ahead * .4; ty = o.y + dy * ahead * .4 / DEEP; if (!free(data, tx, ty)) { tx = o.x; ty = o.y; } }
        f.to = lay(o, tx, ty, s, way); const e = ease(q), h = way > 0 ? ease(Math.min(1, q * 1.8)) : way < 0 ? ease(Math.max(0, q * 1.7 - .7)) : e; f.x = f.from.x + (f.to.x - f.from.x) * e; f.gy = f.from.gy + (f.to.gy - f.from.gy) * e; f.H = f.from.H + (f.to.H - f.from.H) * h; f.lift = Math.sin(Math.PI * Math.min(1, q * 1.08)) * o.leg * z * (way ? .13 : .085 * Math.min(1, o.go)); if (q >= .999) land(); c = curve(way > 0 ? UP : way < 0 ? BELOW : SOLE, u) * Math.min(1.05, o.go);
      } else if (f.air) { // the last step before she stands
        if (moving) land(); else { const to = f.to = lay(o, o.x, o.y, s, 0), n = Math.min(1, f.q + dt / .3), w = f.q >= .98 ? 1 : (n - f.q) / (1 - f.q); f.q = n; f.x += (to.x - f.x) * w; f.gy += (to.gy - f.gy) * w; f.H += (to.H - f.H) * w; f.lift = Math.sin(Math.PI * n) * o.leg * z * .06; c = Math.sin(Math.PI * n) * .2; if (n >= 1) land(); }
      } else if (moving) { c = curve(way > 0 ? UP : way < 0 ? BELOW : SOLE, u) * Math.min(1.05, o.go); const ex = f.x - o.x, ey = (f.gy - gb) * DEEP, d = Math.hypot(ex, ey), most = o.leg * z * .98; if (d > most) { f.x = o.x + ex / d * most; f.gy = gb + ey / d * most / DEEP; } }
      else { const to = lay(o, o.x, o.y, s, 0); if (Math.hypot(f.x - to.x, (f.gy - to.gy) * DEEP) > 3.5 * z && !o.foot[s === 'N' ? 'F' : 'N'].air) { f.air = true; f.q = 0; } }
      f.c += (c - f.c) * Math.min(1, dt * 26);
    }
    // the hips sink as far as the standing legs ask, and come up again like something with weight
    let low = 0; for (const s of FEET) { const f = o.foot[s]; if (f.air) continue; const d = Math.hypot(f.x - o.x, (f.gy - gb) * DEEP) / z, L = o.leg, under = (Hb - f.H) / z; low = Math.max(low, L * .992 + under - Math.sqrt(Math.max(L * L * .3, L * L - d * d)) - Math.max(0, f.c) * L * .24); }
    low = Math.min(low, o.leg * .2); o.dropV += ((low - o.drop) * 380 - o.dropV * 32) * dt; o.drop = clamp(o.drop + o.dropV * dt, -.5, o.leg * .26);
    o.feet = Object.fromEntries(FEET.map(s => { const f = o.foot[s]; return [s, { x: (f.x - o.x) / z, y: (f.gy - f.H - o.y) / z, g: (f.gy - gb) * DEEP / z, h: (f.H + f.lift - Hb) / z, c: f.c }]; }));
  };
  // Nobody walks through anybody. ROOM: how far apart two bodies stand, as on flat ground. He sees her come and steps out of her way; what is left is a touch, and it stops them
  const ROOM = 47; let shy = 0; const apart = (dt, first) => {
    const z = (size(A.y) + size(B.y)) / 2, R = ROOM * z, ex = B.x - A.x, ey = (B.y - A.y) * DEEP, d = Math.hypot(ex, ey), v = Math.hypot(A.vx, A.vy);
    if (first) { const coming = v > 20 && (A.vx * ex + A.vy * ey) / (v * (d || 1)) > .35; if (!(d < R * (coming ? 1.65 : 1.03))) { shy = 0; return false; } let ux = d > 1 ? ex / d : 1, uy = d > 1 ? ey / d : 0; if (coming) { const px = -A.vy / v, py = A.vx / v; if (!shy) shy = Math.sign(px * ex + py * ey) || 1; const go = k => free(data, B.x + px * k * R * .6, B.y + py * k * R * .6 / DEEP); if (!go(shy) && go(-shy)) shy = -shy; ux = ux * .45 + px * shy; uy = uy * .45 + py * shy; } const n = Math.hypot(ux, uy), sp = coming ? Math.max(120, v * .95) : 70; drive(B, dt, ux / n * sp, uy / n * sp, 0, (x, y) => free(data, x, y), 1.8); return true; }
    const hard = R * .86; if (d >= hard) return; const ux = d > 1 ? ex / d : 1, uy = d > 1 ? ey / d : 0, gap = hard - d; for (const [o, k, m] of [[B, 1, .75], [A, -1, .25], [A, -1, 1]]) { if (m === 1 && Math.hypot(B.x - A.x, (B.y - A.y) * DEEP) >= hard - .5) break; const x = o.x + ux * k * gap * m, y = o.y + uy * k * gap * m / DEEP; if (free(data, x, y)) { o.x = x; o.y = y; } }
  };
  const drive = (o, dt, wx, wy, most, keep, hold = 1) => { // wx, wy: the speed that is wanted, as on flat ground; keep(x, y): may she stand there
    if (o.st) { wx *= .8; wy *= .62; } const z = size(o.y), ax = wx - o.vx, ay = wy - o.vy, a = Math.hypot(ax, ay), give = Math.min(a, GRIP * hold * (wx || wy ? 1 : 1.4) * dt), was = o.vx; if (a > .01) { o.vx += ax / a * give; o.vy += ay / a * give; }
    let v = Math.hypot(o.vx, o.vy); if (v < 1 && !wx && !wy) { o.vx = o.vy = v = 0; }
    if (v) { let x = o.x + o.vx * z * dt, y = o.y + o.vy / DEEP * z * dt; if (keep && !keep(x, y)) { let ok = false; const h = Math.atan2(o.vy, o.vx); for (const t of [.35, -.35, .7, -.7, 1.1, -1.1]) { const c = Math.cos(t), u = o.x + Math.cos(h + t) * v * c * z * dt, w = o.y + Math.sin(h + t) * v * c / DEEP * z * dt; if (keep(u, w)) { x = u; y = w; ok = true; break; } } if (!ok) { o.vx *= .6; o.vy *= .6; x = o.x; y = o.y; } } const went = Math.hypot(x - o.x, (y - o.y) * DEEP), up = o.st ? Math.abs(steps(o.st, x, y) - steps(o.st, o.x, o.y)) : 0; o.x = x; o.y = y; pace(o, went, z, up); }
    // how wide the legs swing follows the speed, softly; the hair and the back follow the push
    const amp = v < 6 ? 0 : clamp(.4 + v / 270, 0, 1.14); o.go += (amp - o.go) * Math.min(1, dt * (amp ? 10 : 8)); if (o.go < .004) o.go = 0; const push = clamp((o.vx - was) / dt / GRIP, -1, 1) * o.face; o.lean += (push * .06 - o.lean) * Math.min(1, dt * 9); const pull = clamp(Math.abs(o.vx) / 190, 0, 1) * .2 + push * .12; o.hairV += ((pull - o.hair) * 60 - o.hairV * 7) * dt; o.hair += o.hairV * dt;
    // the body turns after the walk, with a little weight; standing, it stays as it is
    if (v > 14 && (wx || wy)) o.want = Math.atan2(o.vy, o.vx); let d = bend(o.dir, o.want ?? o.dir); if (Math.abs(d) > 2.5) { const f = Math.sin(o.dir + d / 2); if (f < -.2) d -= Math.sign(d) * TAU; } // the long way about goes by the front, so that the face is seen
    o.spin += (d * 150 - o.spin * 21) * dt; o.dir += o.spin * dt; const c = Math.cos(o.dir); if (c * o.face < -.24) o.face = -o.face; const q = bend(0, o.face < 0 ? Math.PI - o.dir : o.dir); o.view = data.side(Math.max(-1.57, Math.min(1.57, Math.abs(q) > 1.571 ? Math.sign(q) * Math.PI - q : q)), o.view);
  };
  const pace = (o, went, z, up) => { o.step += up > .3 * went / (o.stride * z) ? up : went / (o.stride * z * Math.max(.45, o.go)); };
  /** toward a point: true when there. end: come to a soft stop on it */
  const foot = (o, dt, sp, tx, ty, near, end = false) => { const dx = tx - o.x, dy = (ty - o.y) * DEEP, d = Math.hypot(dx, dy), z = size(o.y); if (d <= near) return true; const v = end ? Math.min(sp, Math.max(26, Math.sqrt(2 * GRIP * .55 * d / z))) : sp; const x = o.x, y = o.y; drive(o, dt, dx / d * v, dy / d * v); if (!free(data, o.x, o.y) && free(data, x, y) && !(o === A && loose)) { const w = Math.hypot(o.vx, o.vy); o.x = x + dx / d * w * z * dt; o.y = y + dy / d * w / DEEP * z * dt; o.vx = dx / d * w; o.vy = dy / d * w; if (!free(data, o.x, o.y)) near: for (const r of [1, 2, 3, 5, 8]) for (let i = 0; i < 8; i++) { const u = o.x + Math.cos(i * Math.PI / 4) * r, q = o.y + Math.sin(i * Math.PI / 4) * r; if (free(data, u, q)) { o.x = u; o.y = q; break near; } } } return false; }; // a way is free all along: what carried him off it was his own weight
  const steer = dt => { // she goes on the glass where the thumb points, though the ground up the picture is longer
    const f = Math.min(1, Math.hypot(...stick)), v = 28 + 160 * f, sx = stick[0], sy = stick[1] * 1.3, n = Math.hypot(sx, sy), here = route.room(A.x, A.y); drive(A, dt, sx / n * v, sy / n * v, 0, (x, y) => { if (!free(data, x, y)) return false; const q = route.room(x, y); return q >= 6 || q >= here; }, 1.55); };
  const rest = (o, dt) => drive(o, dt, 0, 0, 0, (x, y) => free(data, x, y));
  const look2 = (o, x) => { if (Math.abs(x - o.x) > 6) o.want = x > o.x ? .72 : Math.PI - .72; };
  // the friend walks where the hero walked, some way behind
  const follow = dt => {
    const l = trail[trail.length - 1]; if (Math.hypot(A.x - l[0], A.y - l[1]) > 5) trail.push([A.x, A.y]); for (let i = Math.min(4, trail.length - 2); i >= 0; i--) if (Math.hypot(trail[i][0] - B.x, trail[i][1] - B.y) < 7) { trail.splice(0, i + 1); break; } let long = Math.hypot(trail[0][0] - B.x, (trail[0][1] - B.y) * DEEP); for (let i = 1; i < trail.length; i++) long += Math.hypot(trail[i][0] - trail[i - 1][0], (trail[i][1] - trail[i - 1][1]) * DEEP);
    const z = size(A.y), far = Math.hypot(A.x - B.x, (A.y - B.y) * DEEP), idle = A.tx === null && !stick[0] && !stick[1]; if (long > far * 1.7 + 70 * z) trail = [...route(B.x, B.y, A.x, A.y), [A.x, A.y]]; /* she has gone round about: he takes the short way */ B.rest = idle ? B.rest + dt : 0; if (B.on ? long < 64 * z || far < 58 * z : long > 96 * z && far > 74 * z) B.on = !B.on;
    if (apart(dt, true)) { B.rest = 0; return; }
    if (B.on) { if (foot(B, dt, clamp(110 + (long / z - 70) * 2, 85, 215), ...trail[Math.min(2, trail.length - 1)], 2)) trail.splice(0, Math.min(3, trail.length - 1)); } else if (idle && B.rest > .25 && beside()) foot(B, dt, 95, ...side, 3, true); else { rest(B, dt); if (B.rest > .35) look2(B, A.x); }
  };
  // and when she stops he comes to stand by her side, not before her
  let side = null; const beside = () => { const z = size(A.y), w = 60 * z; if (Math.abs(A.x - B.x) >= w - 6) return false; side = null; for (const k of [-A.face, A.face]) for (const y of [4, 14, -8]) if (!side && free(data, A.x + k * (w + 3), A.y + y * z)) side = [A.x + k * (w + 3), A.y + y * z]; return !!side; };
  function frame(now) {
    raf = 0; if (off) return; const dt = clamp((now - last) / 1000, .004, .034); last = now; T += dt;
    if ((stick[0] || stick[1]) && !busy && !aim) { A.tx = null; goal = null; path = []; steer(dt); } else if (A.tx !== null && foot(A, dt, 168, A.tx, A.ty, path.length ? 4 : 2, !path.length)) { if (path.length) [A.tx, A.ty] = path.shift(); else { A.tx = null; const f = goal; goal = null; f?.(); } } if (A.tx === null && (busy || !stick[0] && !stick[1])) { rest(A, dt); if (busy && Math.sin(A.dir) < .2 && !aim) look2(A, A.x + A.face * 20); } 
    // caught on a corner: the way is asked for again from here, and for a moment she keeps to its line and not to her weight
    if (A.tx !== null) { if (Math.hypot(A.x - seenAt[0], A.y - seenAt[1]) > 3) { seenAt = [A.x, A.y]; stall = 0; } else if ((stall += dt) > .3) { stall = 0; loose = .6; path = route(A.x, A.y, ...aimed); [A.tx, A.ty] = path.shift() || [A.x, A.y]; A.vx *= .2; A.vy *= .2; } } else stall = 0; loose = Math.max(0, loose - dt);
    follow(dt); apart(dt); tread(A, dt); tread(B, dt); look(); zoom += ((aim ? 1 : 0) - zoom) * Math.min(1, dt * 7); if (ring && (ring.t += dt * 2.4) > 1) ring = null;
    const z = 1 + zoom * .85, c = aim || api.lastAim || [0, 0], w = wide(), ax = (c[0] - cam) * zoom + w / 2 * (1 - zoom), ay = (c[1] + oy) * zoom + vh / 2 * (1 - zoom);
    g.setTransform(k * sc * z, 0, 0, k * sc * z, k * sc * (w / 2 - ax * z), k * sc * (vh / 2 - ay * z)); g.save(); g.translate(-cam, oy); api.t = T; api.cam = cam; api.wide = w; data.draw(g, api); g.restore();
    wake();
  }
  const touch = e => [e.clientX / sc + cam, e.clientY / sc - oy], hit = (x, y) => data.spots.filter(s => seen(s) && x > s.box[0] - 8 && x < s.box[0] + s.box[2] + 8 && y > s.box[1] - 8 && y < s.box[1] + s.box[3] + 8).sort((a, b) => a.box[2] * a.box[3] - b.box[2] * b.box[3])[0];
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (!down) return; down = null; tap(e); });
  const tap = e => { if (busy || off || aim) return; const [x, y] = touch(e), s = hit(x, y); const e1 = s ? s.stand : route(A.x, A.y, x, y).pop() || [A.x, A.y]; ring = { x: e1[0], y: e1[1], t: 0 }; if (s) go(s); else walk(x, y); };
  const go = s => walk(...s.stand, () => { look2(A, s.box[0] + s.box[2] / 2); onSpot(s); }, true);
  const api = {
    A, B, state, size, t: 0, cam: 0, wide: 0, lastAim: null, get night() { return isNight(); }, get ring() { return ring; }, get calm() { return calm(); }, seen, wake, fit,
    /** how close the hero is to a thing, 0 to 1: what is near may catch the light a little */
    close: s => clamp(1.5 - Math.hypot(A.x - s.stand[0], (A.y - s.stand[1]) * 1.5) / 80, 0, 1),
    walk, go, tap: (x, y) => tap({ clientX: x, clientY: y }), push(x, y) { stick = [x, y]; if (x || y) wake(); }, /** the thing within reach of her hand, if any */ get reach() { if (busy || aim) return null; let b = null, m = 62; for (const s of data.spots) if (seen(s)) { const d = Math.hypot(A.x - s.stand[0], (A.y - s.stand[1]) * 1.5); if (d < m) { m = d; b = s; } } return b; }, hold(v) { busy = v; }, get busy() { return busy; }, near(x, y) { aim = [x, y]; api.lastAim = aim; wake(); }, far() { aim = null; wake(); }, /** the eye leaves the hero for a while and looks at another part of the place */ gaze(x) { gaze = x; wake(); },
    /** where a point of the place stands on the glass */ glass: (x, y) => [(x - cam) * sc, (y + oy) * sc], start() { off = false; fit(); }, stop() { off = true; cancelAnimationFrame(raf); raf = 0; }, get moving() { return A.tx !== null || !!(stick[0] || stick[1]); }
  };
  addEventListener('resize', () => { if (!off) fit(); }); return api;
}
