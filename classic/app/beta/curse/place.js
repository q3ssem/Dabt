// A place to walk in. The player touches the ground and the hero goes there; he touches a thing, the hero goes to it and only then learns what it is. Nothing is told from afar and nothing is taken by itself.
//   const p = place({ el, data, state, night, snd, say, onSpot, onBag })
// data: { w, land, blocks, size(y), from: [x, y], spots, draw(g, api) }: land and blocks as ground.js reads them, size how tall a body looks when it stands so low in the picture        a spot: { id, box: [x, y, w, h], stand: [x, y], when(state) }
// show: [top, bottom], how much of the 760 of a painting fills the glass; the eye follows the hero to the sides, and can come close to one thing: near(x, y). push(x, y) moves her by a stick, -1 to 1 each way
import { clamp } from '../../engines/lab/3/kit.js'; import { free, ways } from './ground.js';
const HIGH = 760;
export function place({ cv, data, state, isNight, snd, onSpot, calm }) {
  const g = cv.getContext('2d'); let raf = 0, last = 0, off = true, k = 1, sc = 1, cam = 0, zoom = 0, aim = null, down = null, ring = null, gaze = null, T = 0;
  const A = { x: data.from[0], y: data.from[1], tx: null, ty: null, face: 1, dir: .75, spin: 0, vx: 0, vy: 0, lean: 0, hair: 0, hairV: 0, rest: 0, stride: data.stride[0], step: 0, go: 0 }, B = { x: data.mate[0], y: data.mate[1], face: 1, dir: .75, spin: 0, vx: 0, vy: 0, lean: 0, hair: 0, hairV: 0, rest: 0, stride: data.stride[1], step: 0, go: 0 }, route = ways(data); let goal = null, busy = false, path = [], trail = [[B.x, B.y], [A.x, A.y]], oy = 0, vh = HIGH;
  const seen = s => !s.when || s.when(state), size = data.size, wide = () => innerWidth / sc;
  const fit = () => { k = Math.min(3, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; const [a, b] = data.show; sc = Math.max(innerHeight / (b - a), innerWidth / data.w); vh = innerHeight / sc; oy = vh - b; look(true); wake(); };
  const want = () => clamp((gaze ?? A.x) - wide() / 2, 0, Math.max(0, data.w - wide())), look = now => { cam = now ? want() : cam + (want() - cam) * (gaze === null ? .09 : .05); };
  const wake = () => { if (!raf && !off) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  let stick = [0, 0]; const walk = (x, y, then = null, exact = false) => { path = route(A.x, A.y, x, y, exact); [A.tx, A.ty] = path.shift() || [A.x, A.y]; goal = then; wake(); };
  // Bodies have weight. A walk is a speed that is pushed (GRIP) and a body that turns after it: to go the other way she must first stop. Up and down a picture the ground passes more slowly (DEEP)
  const DEEP = 1.5, GRIP = 560, TAU = Math.PI * 2, bend = (a, b) => ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
  const drive = (o, dt, wx, wy, most, keep, hold = 1) => { // wx, wy: the speed that is wanted, as on flat ground; keep(x, y): may she stand there
    const z = size(o.y), ax = wx - o.vx, ay = wy - o.vy, a = Math.hypot(ax, ay), give = Math.min(a, GRIP * hold * (wx || wy ? 1 : 1.4) * dt), was = o.vx; if (a > .01) { o.vx += ax / a * give; o.vy += ay / a * give; }
    let v = Math.hypot(o.vx, o.vy); if (v < 1 && !wx && !wy) { o.vx = o.vy = v = 0; }
    if (v) { let x = o.x + o.vx * z * dt, y = o.y + o.vy / DEEP * z * dt; if (keep && !keep(x, y)) { let ok = false; const h = Math.atan2(o.vy, o.vx); for (const t of [.35, -.35, .7, -.7, 1.1, -1.1]) { const c = Math.cos(t), u = o.x + Math.cos(h + t) * v * c * z * dt, w = o.y + Math.sin(h + t) * v * c / DEEP * z * dt; if (keep(u, w)) { x = u; y = w; ok = true; break; } } if (!ok) { o.vx *= .6; o.vy *= .6; x = o.x; y = o.y; } } const went = Math.hypot(x - o.x, (y - o.y) * DEEP); o.x = x; o.y = y; pace(o, went, z); }
    // how wide the legs swing follows the speed, softly; the hair and the back follow the push
    const amp = v < 6 ? 0 : clamp(.4 + v / 270, 0, 1.14); o.go += (amp - o.go) * Math.min(1, dt * (amp ? 10 : 8)); if (o.go < .004) o.go = 0; const push = clamp((o.vx - was) / dt / GRIP, -1, 1) * o.face; o.lean += (push * .06 - o.lean) * Math.min(1, dt * 9); const pull = clamp(Math.abs(o.vx) / 190, 0, 1) * .2 + push * .12; o.hairV += ((pull - o.hair) * 60 - o.hairV * 7) * dt; o.hair += o.hairV * dt;
    // the body turns after the walk, with a little weight; standing, it stays as it is
    if (v > 14 && (wx || wy)) o.want = Math.atan2(o.vy, o.vx); let d = bend(o.dir, o.want ?? o.dir); if (Math.abs(d) > 2.5) { const f = Math.sin(o.dir + d / 2); if (f < -.2) d -= Math.sign(d) * TAU; } // the long way about goes by the front, so that the face is seen
    o.spin += (d * 150 - o.spin * 21) * dt; o.dir += o.spin * dt; const c = Math.cos(o.dir); if (c * o.face < -.24) o.face = -o.face; const q = bend(0, o.face < 0 ? Math.PI - o.dir : o.dir); o.view = data.side(Math.max(-1.57, Math.min(1.57, Math.abs(q) > 1.571 ? Math.sign(q) * Math.PI - q : q)), o.view);
  };
  const pace = (o, went, z) => { const was = o.step; o.step += went / (o.stride * z * Math.max(.45, o.go)); if (Math.floor(was + .5) !== Math.floor(o.step + .5) && o === A && o.go > .3) snd.cut('dull', { len: .08, vol: .05 + .09 * o.go, rate: 1.45 + Math.random() * .3 }); };
  /** toward a point: true when there. end: come to a soft stop on it */
  const foot = (o, dt, sp, tx, ty, near, end = false) => { const dx = tx - o.x, dy = (ty - o.y) * DEEP, d = Math.hypot(dx, dy), z = size(o.y); if (d <= near) return true; const v = end ? Math.min(sp, Math.max(26, Math.sqrt(2 * GRIP * .55 * d / z))) : sp; const x = o.x, y = o.y; drive(o, dt, dx / d * v, dy / d * v); if (!free(data, o.x, o.y) && free(data, x, y)) { const w = Math.hypot(o.vx, o.vy); o.x = x + dx / d * w * z * dt; o.y = y + dy / d * w / DEEP * z * dt; o.vx = dx / d * w; o.vy = dy / d * w; if (!free(data, o.x, o.y)) near: for (const r of [1, 2, 3, 5, 8]) for (let i = 0; i < 8; i++) { const u = o.x + Math.cos(i * Math.PI / 4) * r, q = o.y + Math.sin(i * Math.PI / 4) * r; if (free(data, u, q)) { o.x = u; o.y = q; break near; } } } return false; }; // a way is free all along: what carried him off it was his own weight
  const steer = dt => { // she goes on the glass where the thumb points, though the ground up the picture is longer
    const f = Math.min(1, Math.hypot(...stick)), v = 28 + 160 * f, sx = stick[0], sy = stick[1] * 1.3, n = Math.hypot(sx, sy), here = route.room(A.x, A.y); drive(A, dt, sx / n * v, sy / n * v, 0, (x, y) => { if (!free(data, x, y)) return false; const q = route.room(x, y); return q >= 6 || q >= here; }, 1.55); };
  const rest = (o, dt) => drive(o, dt, 0, 0, 0, (x, y) => free(data, x, y));
  const look2 = (o, x) => { if (Math.abs(x - o.x) > 6) o.want = x > o.x ? .72 : Math.PI - .72; };
  // the friend walks where the hero walked, some way behind
  const follow = dt => {
    const l = trail[trail.length - 1]; if (Math.hypot(A.x - l[0], A.y - l[1]) > 5) trail.push([A.x, A.y]); for (let i = Math.min(4, trail.length - 2); i >= 0; i--) if (Math.hypot(trail[i][0] - B.x, trail[i][1] - B.y) < 7) { trail.splice(0, i + 1); break; } let long = Math.hypot(trail[0][0] - B.x, (trail[0][1] - B.y) * DEEP); for (let i = 1; i < trail.length; i++) long += Math.hypot(trail[i][0] - trail[i - 1][0], (trail[i][1] - trail[i - 1][1]) * DEEP);
    const z = size(A.y), far = Math.hypot(A.x - B.x, (A.y - B.y) * DEEP), idle = A.tx === null && !stick[0] && !stick[1]; if (long > far * 1.7 + 70 * z) trail = [...route(B.x, B.y, A.x, A.y), [A.x, A.y]]; /* she has gone round about: he takes the short way */ B.rest = idle ? B.rest + dt : 0; if (B.on ? long < 62 * z || far < 40 * z : long > 92 * z && far > 60 * z) B.on = !B.on;
    if (B.on) { if (foot(B, dt, clamp(110 + (long / z - 70) * 2, 85, 215), ...trail[Math.min(2, trail.length - 1)], 2)) trail.splice(0, Math.min(3, trail.length - 1)); } else if (idle && B.rest > .25 && beside()) foot(B, dt, 95, ...side, 3, true); else { rest(B, dt); if (B.rest > .35) look2(B, A.x); }
  };
  // and when she stops he comes to stand by her side, not before her
  let side = null; const beside = () => { const z = size(A.y), w = 58 * z; if (Math.abs(A.x - B.x) >= w - 6) return false; side = null; for (const k of [-A.face, A.face]) for (const y of [4, 14, -8]) if (!side && free(data, A.x + k * (w + 3), A.y + y * z)) side = [A.x + k * (w + 3), A.y + y * z]; return !!side; };
  function frame(now) {
    raf = 0; if (off) return; const dt = clamp((now - last) / 1000, .004, .034); last = now; T += dt;
    if ((stick[0] || stick[1]) && !busy && !aim) { A.tx = null; goal = null; path = []; steer(dt); } else if (A.tx !== null && foot(A, dt, 168, A.tx, A.ty, path.length ? 9 : 2, !path.length)) { if (path.length) [A.tx, A.ty] = path.shift(); else { A.tx = null; const f = goal; goal = null; f?.(); } } if (A.tx === null && (busy || !stick[0] && !stick[1])) { rest(A, dt); if (busy && Math.sin(A.dir) < .2 && !aim) look2(A, A.x + A.face * 20); } follow(dt); look(); zoom += ((aim ? 1 : 0) - zoom) * Math.min(1, dt * 7); if (ring && (ring.t += dt * 2.4) > 1) ring = null;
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
