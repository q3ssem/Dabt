// A place to walk in. The player touches the ground and the hero goes there; he touches a thing, the hero goes to it and only then learns what it is. Nothing is told from afar and nothing is taken by itself.
//   const p = place({ el, data, state, night, snd, say, onSpot, onBag })
// data: { w, walk: [left, right, back, front], from: [x, y], spots, draw(g, api) }        a spot: { id, box: [x, y, w, h], stand: [x, y], when(state) }
// The ground is 760 high; the eye follows the hero to the sides, and can come close to one thing: near(x, y)
import { clamp } from '../../engines/lab/3/kit.js';
export const HIGH = 760;
export function place({ cv, data, state, isNight, snd, onSpot, calm }) {
  const g = cv.getContext('2d'); let raf = 0, last = 0, off = true, k = 1, sc = 1, cam = 0, zoom = 0, aim = null, down = null, ring = null, gaze = null, T = 0;
  const A = { x: data.from[0], y: data.from[1], tx: null, ty: null, face: -1, step: 0, go: 0 }, B = { x: A.x + 70, y: A.y - 18, face: -1, step: 0, go: 0 }; let goal = null, busy = false;
  const seen = s => !s.when || s.when(state), size = y => .84 + .26 * (y - data.walk[2]) / (data.walk[3] - data.walk[2]), wide = () => innerWidth / sc;
  const fit = () => { k = Math.min(3, devicePixelRatio || 1); cv.width = innerWidth * k; cv.height = innerHeight * k; sc = innerHeight / HIGH; look(true); wake(); };
  const want = () => clamp((gaze ?? A.x) - wide() / 2, 0, Math.max(0, data.w - wide())), look = now => { cam = now ? want() : cam + (want() - cam) * (gaze === null ? .09 : .05); };
  const wake = () => { if (!raf && !off) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const walk = (x, y, then = null) => { A.tx = clamp(x, data.walk[0], data.walk[1]); A.ty = clamp(y, data.walk[2], data.walk[3]); goal = then; wake(); };
  const foot = (o, dt, sp, tx, ty, near) => { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy * 1.6); if (d <= near) { o.go = Math.max(0, o.go - dt * 7); return true; } const v = Math.min(sp * dt, d); o.x += dx / d * v; o.y += dy / d * v; if (Math.abs(dx) > 3) o.face = Math.sign(dx); o.go = Math.min(1, o.go + dt * 6); const was = o.step; o.step += v / 27; if (Math.floor(was) !== Math.floor(o.step) && sp > 100 && o === A) snd.cut('dull', { len: .08, vol: .13, rate: 1.5 + Math.random() * .3 }); return false; };
  function frame(now) {
    raf = 0; if (off) return; const dt = clamp((now - last) / 1000, .004, .034); last = now; T += dt;
    if (A.tx !== null && foot(A, dt, 235, A.tx, A.ty, 2)) { A.tx = null; const f = goal; goal = null; f?.(); } else if (A.tx === null) A.go = Math.max(0, A.go - dt * 7);
    foot(B, dt, 205, A.x - A.face * 62, clamp(A.y - 16, data.walk[2], data.walk[3]), 26); look(); zoom += ((aim ? 1 : 0) - zoom) * Math.min(1, dt * 7); if (ring && (ring.t += dt * 2.4) > 1) ring = null;
    const z = 1 + zoom * .85, c = aim || api.lastAim || [0, 0], w = wide(), ax = (c[0] - cam) * zoom + w / 2 * (1 - zoom), ay = c[1] * zoom + HIGH / 2 * (1 - zoom);
    g.setTransform(k * sc * z, 0, 0, k * sc * z, k * sc * (w / 2 - ax * z), k * sc * (HIGH / 2 - ay * z)); g.save(); g.translate(-cam, 0); api.t = T; api.cam = cam; api.wide = w; data.draw(g, api); g.restore();
    wake();
  }
  const touch = e => [e.clientX / sc + cam, e.clientY / sc], hit = (x, y) => data.spots.filter(s => seen(s) && x > s.box[0] - 8 && x < s.box[0] + s.box[2] + 8 && y > s.box[1] - 8 && y < s.box[1] + s.box[3] + 8).sort((a, b) => a.box[2] * a.box[3] - b.box[2] * b.box[3])[0];
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (!down || busy || off || aim) return; const [x, y] = touch(e), s = hit(x, y); down = null; ring = { x: s ? s.stand[0] : clamp(x, data.walk[0], data.walk[1]), y: s ? s.stand[1] : clamp(y, data.walk[2], data.walk[3]), t: 0 }; if (s) walk(...s.stand, () => { A.face = Math.sign(s.box[0] + s.box[2] / 2 - A.x) || A.face; onSpot(s); }); else walk(x, y); });
  const api = {
    A, B, state, size, t: 0, cam: 0, wide: 0, lastAim: null, get night() { return isNight(); }, get ring() { return ring; }, get calm() { return calm(); }, seen, wake, fit,
    /** how close the hero is to a thing, 0 to 1: what is near may catch the light a little */
    close: s => clamp(1.5 - Math.hypot(A.x - s.stand[0], (A.y - s.stand[1]) * 1.5) / 110, 0, 1),
    walk, hold(v) { busy = v; }, get busy() { return busy; }, near(x, y) { aim = [x, y]; api.lastAim = aim; wake(); }, far() { aim = null; wake(); }, /** the eye leaves the hero for a while and looks at another part of the place */ gaze(x) { gaze = x; wake(); },
    /** where a point of the place stands on the glass */ glass: (x, y) => [(x - cam) * sc, y * sc], start() { off = false; fit(); }, stop() { off = true; cancelAnimationFrame(raf); raf = 0; }, get moving() { return A.tx !== null; }
  };
  addEventListener('resize', () => { if (!off) fit(); }); return api;
}
