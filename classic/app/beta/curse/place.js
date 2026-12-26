// A place to walk in. The player touches the ground and the hero goes there; he touches a thing, the hero goes to it and only then learns what it is. Nothing is told from afar and nothing is taken by itself.
//   const p = place({ el, data, state, night, snd, say, onSpot, onBag })
// data: { w, land, blocks, size(y), from: [x, y], spots, draw(g, api) }: land and blocks as ground.js reads them, size how tall a body looks when it stands so low in the picture        a spot: { id, box: [x, y, w, h], stand: [x, y], when(state) }
// show: [top, bottom], how much of the 760 of a painting fills the glass; the eye follows the hero to the sides, and can come close to one thing: near(x, y). push(x, y) moves her by a stick, -1 to 1 each way
import { clamp } from '../../engines/lab/3/kit.js'; import { free, ways } from './ground.js';
const HIGH = 760;
export function place({ cv, data, state, isNight, snd, onSpot, calm }) {
  const g = cv.getContext('2d'); let raf = 0, last = 0, off = true, k = 1, sc = 1, cam = 0, zoom = 0, aim = null, down = null, ring = null, gaze = null, T = 0;
  const A = { x: data.from[0], y: data.from[1], tx: null, ty: null, face: -1, turn: -1, v: 0, stride: data.stride[0], step: 0, go: 0 }, B = { x: data.mate[0], y: data.mate[1], face: -1, turn: -1, v: 0, stride: data.stride[1], step: 0, go: 0 }, route = ways(data); let goal = null, busy = false, path = [], trail = [[B.x, B.y], [A.x, A.y]], oy = 0, vh = HIGH;
  const seen = s => !s.when || s.when(state), size = data.size, wide = () => innerWidth / sc;
  const fit = () => { k = Math.min(3, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; const [a, b] = data.show; sc = Math.max(innerHeight / (b - a), innerWidth / data.w); vh = innerHeight / sc; oy = vh - b; look(true); wake(); };
  const want = () => clamp((gaze ?? A.x) - wide() / 2, 0, Math.max(0, data.w - wide())), look = now => { cam = now ? want() : cam + (want() - cam) * (gaze === null ? .09 : .05); };
  const wake = () => { if (!raf && !off) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  let stick = [0, 0]; const walk = (x, y, then = null, exact = false) => { path = route(A.x, A.y, x, y, exact); [A.tx, A.ty] = path.shift() || [A.x, A.y]; goal = then; wake(); };
  const tread = (o, v) => { const was = o.step; o.step += v / (o.stride * size(o.y)); if (Math.floor(was + .5) !== Math.floor(o.step + .5) && o === A) snd.cut('dull', { len: .08, vol: .13, rate: 1.5 + Math.random() * .3 }); };
  const slow = (o, dt) => { o.v = Math.max(0, o.v - dt * 700); o.go = Math.max(0, o.go - dt * 6); };
  // feet: she starts and stops softly, and up and down a picture the ground passes more slowly than along it
  const foot = (o, dt, sp, tx, ty, near, end = false) => {
    const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d <= near) return true; const deep = Math.hypot(dx / d, dy / d * 1.5), most = end ? Math.max(45, Math.sqrt(d * 520)) : 1e3; o.v = Math.min(sp, most, o.v + dt * 520); const v = Math.min(o.v * size(o.y) * dt, d * deep), m = v / deep;
    o.x += dx / d * m; o.y += dy / d * m; if (Math.abs(dx) > 2 && Math.abs(dx) > Math.abs(dy) * .12) o.face = Math.sign(dx); o.go = Math.min(1, o.go + dt * 6, .35 + o.v / 130); tread(o, v); return false;
  };
  const steer = dt => { // by the stick: along an edge she slides, over it she never goes
    const f = Math.min(1, Math.hypot(...stick)), a = Math.atan2(stick[1] / 1.5, stick[0]); A.v = Math.min(190 * f, A.v + dt * 520); const v = A.v * size(A.y) * dt, here = route.room(A.x, A.y);
    for (const t of [0, .4, -.4, .8, -.8, 1.2, -1.2]) { const x = A.x + Math.cos(a + t) * v, y = A.y + Math.sin(a + t) * v, r = route.room(x, y); if (!free(data, x, y) || r < 6 && r < here) continue; A.x = x; A.y = y; if (Math.abs(stick[0]) > .15) A.face = Math.sign(stick[0]); A.go = Math.min(1, A.go + dt * 6, .35 + A.v / 130); tread(A, v); return; } slow(A, dt);
  };
  // the friend walks where the hero walked, some way behind
  const follow = dt => {
    const l = trail[trail.length - 1]; if (Math.hypot(A.x - l[0], A.y - l[1]) > 5) trail.push([A.x, A.y]); let far = Math.hypot(A.x - B.x, A.y - B.y), left = 66 * size(A.y); while (trail.length > 1 && Math.hypot(trail[0][0] - B.x, trail[0][1] - B.y) < 6) trail.shift(); let long = 0; for (let i = 1; i < trail.length; i++) long += Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][1] - trail[i - 1][1]);
    if (far > left && long > left * .8) foot(B, dt, 185 + clamp(long - left, 0, 60), ...trail[0], 3); else if (A.tx === null && beside()) foot(B, dt, 120, ...side, 3, true); else { slow(B, dt); if (A.tx === null && Math.abs(A.x - B.x) > 6) B.face = Math.sign(A.x - B.x); }
  };
  // and when she stops he comes to stand by her side, not before her
  let side = null; const beside = () => { const z = size(A.y), w = 58 * z; if (Math.abs(A.x - B.x) >= w - 6) return false; side = null; for (const k of [-A.face, A.face]) for (const y of [4, 14, -8]) if (!side && free(data, A.x + k * (w + 3), A.y + y * z)) side = [A.x + k * (w + 3), A.y + y * z]; return !!side; };
  function frame(now) {
    raf = 0; if (off) return; const dt = clamp((now - last) / 1000, .004, .034); last = now; T += dt;
    if ((stick[0] || stick[1]) && !busy && !aim) { A.tx = null; goal = null; path = []; steer(dt); } else if (A.tx !== null && foot(A, dt, 190, A.tx, A.ty, path.length ? 4 : 1.5, !path.length)) { if (path.length) [A.tx, A.ty] = path.shift(); else { A.tx = null; const f = goal; goal = null; f?.(); } } if (A.tx === null && !(stick[0] || stick[1]) || busy && A.tx === null) slow(A, dt); for (const o of [A, B]) o.turn += (o.face - o.turn) * Math.min(1, dt * 16);
    follow(dt); look(); zoom += ((aim ? 1 : 0) - zoom) * Math.min(1, dt * 7); if (ring && (ring.t += dt * 2.4) > 1) ring = null;
    const z = 1 + zoom * .85, c = aim || api.lastAim || [0, 0], w = wide(), ax = (c[0] - cam) * zoom + w / 2 * (1 - zoom), ay = (c[1] + oy) * zoom + vh / 2 * (1 - zoom);
    g.setTransform(k * sc * z, 0, 0, k * sc * z, k * sc * (w / 2 - ax * z), k * sc * (vh / 2 - ay * z)); g.save(); g.translate(-cam, oy); api.t = T; api.cam = cam; api.wide = w; data.draw(g, api); g.restore();
    wake();
  }
  const touch = e => [e.clientX / sc + cam, e.clientY / sc - oy], hit = (x, y) => data.spots.filter(s => seen(s) && x > s.box[0] - 8 && x < s.box[0] + s.box[2] + 8 && y > s.box[1] - 8 && y < s.box[1] + s.box[3] + 8).sort((a, b) => a.box[2] * a.box[3] - b.box[2] * b.box[3])[0];
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (!down || busy || off || aim) return; const [x, y] = touch(e), s = hit(x, y); down = null; const e1 = s ? s.stand : route(A.x, A.y, x, y).pop() || [A.x, A.y]; ring = { x: e1[0], y: e1[1], t: 0 }; if (s) go(s); else walk(x, y); });
  const go = s => walk(...s.stand, () => { A.face = Math.sign(s.box[0] + s.box[2] / 2 - A.x) || A.face; if (s.turn) A.face = s.turn; onSpot(s); }, true);
  const api = {
    A, B, state, size, t: 0, cam: 0, wide: 0, lastAim: null, get night() { return isNight(); }, get ring() { return ring; }, get calm() { return calm(); }, seen, wake, fit,
    /** how close the hero is to a thing, 0 to 1: what is near may catch the light a little */
    close: s => clamp(1.5 - Math.hypot(A.x - s.stand[0], (A.y - s.stand[1]) * 1.5) / 80, 0, 1),
    walk, go, push(x, y) { stick = [x, y]; if (x || y) wake(); }, /** the thing within reach of her hand, if any */ get reach() { if (busy || aim) return null; let b = null, m = 62; for (const s of data.spots) if (seen(s)) { const d = Math.hypot(A.x - s.stand[0], (A.y - s.stand[1]) * 1.5); if (d < m) { m = d; b = s; } } return b; }, hold(v) { busy = v; }, get busy() { return busy; }, near(x, y) { aim = [x, y]; api.lastAim = aim; wake(); }, far() { aim = null; wake(); }, /** the eye leaves the hero for a while and looks at another part of the place */ gaze(x) { gaze = x; wake(); },
    /** where a point of the place stands on the glass */ glass: (x, y) => [(x - cam) * sc, (y + oy) * sc], start() { off = false; fit(); }, stop() { off = true; cancelAnimationFrame(raf); raf = 0; }, get moving() { return A.tx !== null || !!(stick[0] || stick[1]); }
  };
  addEventListener('resize', () => { if (!off) fit(); }); return api;
}
