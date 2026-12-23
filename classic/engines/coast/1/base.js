// coast/1: the base of the hand-painted coast puzzles. Pictures, day and night, water light, and a board with one painted backdrop and one moving layer.
import { ease } from './motion.js';
import { snd } from '../../sound/1.js';
const door = self.door;
export const VW = 430, VH = 932, ART_W = 620, ART_X = -95;
export const root = document.documentElement, $ = id => document.getElementById(id), find = s => document.querySelector(s), findAll = s => document.querySelectorAll(s);
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const still = () => door.settings.calm === true;
export const buzz = p => { if (door.settings.haptics !== false) try { navigator.vibrate?.(p); } catch {} };
export const night = () => root.dataset.t === 'night';
export function pickTheme() { root.dataset.t = door.settings.theme === 'dark' ? 'night' : 'day'; }
export const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const pics = new Map();
/** a picture file, kept once it has come */
export const load = src => { if (!pics.has(src)) pics.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pics.delete(src); no(Error('لم تصل الصورة: ' + String(src).split('/').pop())); }; i.src = src; })); return pics.get(src); };
export { snd };

/* ---------- moving light on the water: two drifting copies of one seamless pattern, cut to the painted sea ---------- */
let ripple = null;
function ripples() {
  if (ripple) return ripple; const n = 192, c = sheetOf(n, n), g = c.getContext('2d'), d = g.createImageData(n, n), T = Math.PI * 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const px = x / n * T - 250, py = y / n * T - 250; let ix = px, iy = py, v = 1; for (let k = 0; k < 4; k++) { const t = 23 * (1 - 3.5 / (k + 1)); [ix, iy] = [px + Math.cos(t - ix) + Math.sin(t + iy), py + Math.sin(t - iy) + Math.cos(t + ix)]; v += 1 / Math.hypot(px / (Math.sin(ix + t) / .005), py / (Math.cos(iy + t) / .005)); } v = Math.abs(1.17 - (v / 4) ** 1.4) ** 8; const o = (y * n + x) * 4; d.data[o] = 236; d.data[o + 1] = 255; d.data[o + 2] = 248; d.data[o + 3] = Math.min(255, v * 255); }
  g.putImageData(d, 0, 0); return ripple = c;
}

/* ---------- the board: one painted backdrop, one moving layer ---------- */
export function board(back, front) {
  let party = 0, petals = [], bits = [], rings = [], show = null, pack = null, game = null, raf = 0, dirty = false, hot = false, seen = 0, step = 0, sc = 1, ox = 0, oy = 0, k = 1, sea = null;
  const g = front.getContext('2d');
  function fit() {
    const w = innerWidth, h = innerHeight; k = Math.min(3, Math.max(1.5, devicePixelRatio || 1));
    sc = Math.min(w / VW, h / VH); ox = (w - VW * sc) / 2; oy = (h - VH * sc) / 2;
    for (const c of [back, front]) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    root.style.setProperty('--s', sc); root.style.setProperty('--ox', ox + 'px'); root.style.setProperty('--oy', oy + 'px');
    if (pack) paint(); wake();
  }
  function paint() { // mirrored copies carry the scene past the edges on any screen
    const b = back.getContext('2d'); b.imageSmoothingQuality = 'high';
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
      const x = ox + (ART_X + i * ART_W) * sc, y = oy + j * VH * sc, fx = i & 1, fy = j & 1;
      if (x > innerWidth || y > innerHeight || x + ART_W * sc < 0 || y + VH * sc < 0) continue;
      b.setTransform(k * sc * (fx ? -1 : 1), 0, 0, k * sc * (fy ? -1 : 1), k * (x + (fx ? ART_W * sc : 0)), k * (y + (fy ? VH * sc : 0)));
      b.drawImage(pack.bg, 0, 0, ART_W + .5, VH + .5);
    }
  }
  function frame(now) { // full speed while something moves; about 30 quiet frames a second for water and light
    raf = 0; if (!game) return; const idle = game.idle && !still(); if (!dirty && !hot) { if (!idle) return; if (now - seen < 31) { raf = requestAnimationFrame(frame); return; } }
    dirty = false; step = Math.min(.05, (now - seen) / 1000 || 0); seen = now;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, front.width, front.height); g.setTransform(k * sc, 0, 0, k * sc, k * ox, k * oy);
    if (pack.sea && !still()) shimmer(now); hot = !!game.draw(g, now); if (rings.length || bits.length) hot = scatter() || hot; if (party) hot = shower(now) || hot; if (show) hot = finger(now) || hot; if (hot || dirty || idle) raf ||= requestAnimationFrame(frame);
  }
  function shimmer(now) {
    const m = pack.sea, t = ripples(); sea ||= sheetOf(m.width, m.height); const w = sea.getContext('2d'), a = now / 1000; w.setTransform(1, 0, 0, 1, 0, 0); w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, sea.width, sea.height); const p = pack.wave ||= w.createPattern(t, 'repeat');
    const lay = (x, y, z, o) => { w.setTransform(z, 0, 0, z, x, y); w.globalAlpha = o; w.fillStyle = p; w.fillRect(-400, -400, 1400, 1400); }; w.globalCompositeOperation = 'lighter'; lay(Math.sin(a * .21) * 26 + a * 5 % (192 * .62), a * 3.2 % (192 * .62), .62, .5); lay(-(a * 4 % (192 * .47)), Math.cos(a * .17) * 22, .47, .36);
    w.setTransform(1, 0, 0, 1, 0, 0); w.globalAlpha = 1; w.globalCompositeOperation = 'destination-in'; w.drawImage(m, 0, 0); g.globalAlpha = night() ? .2 : .42; g.drawImage(sea, ART_X, 0, ART_W, VH); g.globalAlpha = 1;
  }
  function scatter() {
    rings = rings.filter(o => (o.t += step / o.life) < 1); for (const o of rings) { if (o.t < 0) continue; const r = o.a + (o.b - o.a) * (1 - (1 - o.t) ** 2); g.globalAlpha = (1 - o.t) * o.o; g.strokeStyle = o.col; g.lineWidth = o.w * (1 - o.t * .6); g.beginPath(); g.ellipse(o.x, o.y, r, r * o.flat, 0, 0, 7); g.stroke(); }
    bits = bits.filter(o => (o.t += step / o.life) < 1); for (const o of bits) { o.vy += o.g * step; o.vx *= 1 - 1.8 * step; if (!o.g) o.vy *= 1 - 1.8 * step; o.x += o.vx * step; o.y += o.vy * step; g.globalAlpha = (1 - o.t) * o.o; g.fillStyle = o.col; if (o.star) { const s = o.r * (1 - o.t * .5) * 1.7; g.save(); g.translate(o.x, o.y); g.rotate(o.t * 2); g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? s * .32 : s, u = i * Math.PI / 4; g.lineTo(Math.cos(u) * q, Math.sin(u) * q); } g.fill(); g.restore(); } else { g.beginPath(); g.arc(o.x, o.y, o.r * (1 + o.grow * o.t), 0, 7); g.fill(); } }
    g.globalAlpha = 1; return rings.length + bits.length > 0;
  }
  function finger(now) { // shows the very first gesture, three times or until the player touches
    const T = 1900, e = now - show.t; if (e > T * 3) { show = null; return false; } const q = e % T / T, P = show.path, drag = P.length > 1, m = drag ? ease((q - .24) / .46) : 0, on = drag ? q > .16 && q < .78 : q > .34 && q < .56, L = (P.length - 1) * m, i = Math.min(P.length - 2, L | 0), a = drag ? P[i] : P[0], z = drag ? P[i + 1] : P[0], u = L - i, x = drag ? a[0] + (z[0] - a[0]) * u : a[0], y = drag ? a[1] + (z[1] - a[1]) * u : a[1], f = Math.min(1, q * 7, (1 - q) * 7), h = on ? 0 : 9;
    g.globalAlpha = f * .28; g.fillStyle = '#07141c'; g.beginPath(); g.ellipse(x + 4 + h * .5, y + 6 + h, 17, 17, 0, 0, 7); g.fill(); g.globalAlpha = f * .9; g.fillStyle = '#fff8e6'; g.beginPath(); g.arc(x, y, on ? 15 : 18, 0, 7); g.fill(); g.globalAlpha = f; g.strokeStyle = '#e39a1f'; g.lineWidth = 3.5; g.stroke(); if (on) { g.globalAlpha = f * .55; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke(); } g.globalAlpha = 1; return true;
  }
  function shower(now) { // bougainvillea petals drift over the finished board
    const t = (now - party) / 1000; if (t > 3.2) { party = 0; return false; }
    for (const p of petals) { const y = p.y + t * p.v, x = p.x + Math.sin(t * p.w + p.f) * 22; if (y < -20 || y > VH + 20) continue; g.save(); g.translate(x, y); g.rotate(t * p.r + p.f); g.scale(1, .45 + .55 * Math.abs(Math.sin(t * p.w + p.f))); g.globalAlpha = Math.min(1, (3.2 - t) * 2); g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.s); g.quadraticCurveTo(p.s, -p.s * .2, 0, p.s); g.quadraticCurveTo(-p.s, -p.s * .2, 0, -p.s); g.fill(); g.restore(); }
    g.globalAlpha = 1; return true;
  }
  function wake() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); }
  const at = e => [(e.clientX - ox) / sc, (e.clientY - oy) / sc];
  let id = null;
  front.onpointerdown = e => { if (!game) return; if (id !== null) { if (!e.isPrimary) return; id = null; game.up?.(...at(e), true); } // a finger the phone forgot to lift does not hold the board
    show = null; id = e.pointerId; try { front.setPointerCapture(id); } catch {} game.down?.(...at(e)); wake(); };
  front.onpointermove = e => { if (e.pointerId !== id || !game) return; for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) game.move?.(...at(v)); wake(); };
  front.onpointerup = front.onpointercancel = e => { if (e.pointerId !== id) return; id = null; game?.up?.(...at(e), e.type === 'pointercancel'); wake(); };
  addEventListener('resize', fit); door.on('settings', () => wake());
  /** put a painted piece on the board, centred on x, y */
  function put(name, x, y, o = {}) {
    const m = pack.map[name]; if (!m) return; const s = (o.s || 1) / 3, w = m[2] * s, h = m[3] * s, sheet = o.lit ? pack.sheet : pack.dim;
    if (o.a !== undefined) { if (o.a <= 0) return; g.globalAlpha = o.a; }
    if (o.r) { g.save(); g.translate(x, y); g.rotate(o.r); g.drawImage(sheet, m[0], m[1], m[2], m[3], -w / 2, -h / 2, w, h); g.restore(); }
    else g.drawImage(sheet, m[0], m[1], m[2], m[3], x - w / 2, y - h / 2, w, h);
    g.globalAlpha = 1;
  }
  /** part of a piece: u0..u1 across its width, drawn into a box */
  function part(name, u0, u1, x, y, w, h, lit) { const m = pack.map[name]; g.drawImage(lit ? pack.sheet : pack.dim, m[0] + m[2] * u0, m[1], m[2] * (u1 - u0), m[3], x, y, w, h); }
  const free = () => game && !still() && bits.length < 220;
  const burst = (x, y, n, o = {}) => { if (!free()) return; for (let i = 0; i < n; i++) { const a = (o.dir ?? 0) + (Math.random() - .5) * (o.arc ?? 6.283), v = (o.v || 60) * (.35 + Math.random() * .65); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g || 0, r: (o.r || 2.6) * (.55 + Math.random() * .8), grow: o.grow || 0, life: (o.life || .6) * (.6 + Math.random() * .6), t: 0, o: o.o || .9, star: o.star, col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col || '#fff' }); } wake(); };
  const wave = (x, y, a, b, o = {}) => { if (!free()) return; rings.push({ x, y, a, b, life: o.life || .7, w: o.w || 2.6, o: o.o || .85, flat: o.flat || 1, col: o.col || '#f0fffa', t: -(o.wait || 0) / (o.life || .7) }); wake(); };
  return {
    g, put, part, wake, fit, burst, wave,
    /** let a finger demonstrate one gesture along these points */
    teach(path) { show = path && !still() ? { path, t: performance.now() } : null; wake(); },
    cheer(cols = ['#e0567f', '#d8487a', '#f4a6bf', '#f0b23a']) { if (still()) return; party = performance.now(); petals = Array.from({ length: 46 }, (_, i) => ({ x: Math.random() * VW, y: -30 - Math.random() * 420, v: 260 + Math.random() * 190, w: 2 + Math.random() * 2.5, r: Math.random() * 3 - 1.5, f: Math.random() * 6, s: 6 + Math.random() * 6, c: cols[i % 4] })); wake(); },
    open(p, make) { game?.close?.(); party = 0; bits = []; rings = []; show = null; hot = false; pack = p; fit(); game = make; wake(); }, close() { game?.close?.(); game = null; id = null; show = null; },
    get pack() { return pack; }
  };
}
