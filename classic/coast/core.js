// Shared base: pictures, light and dark, sound, saving, the drawing loop.
import { MAPS } from './art/maps.js';
import { ease } from './motion.js';
export const VW = 430, VH = 932, ART_W = 620, ART_X = -95;
// a hosting page hands over a shadow root (see shell.js); alone, the document itself is the stage
export const host = self.coastHost || null;
const place = host ? host.shadow : document, base = host ? host.base : '';
export const $ = id => place.getElementById(id), find = s => place.querySelector(s), findAll = s => place.querySelectorAll(s);
export const file = n => `${base}art/${n}`;
export const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- saving: one key, never fatal ---------- */
const KEY = 'coast-puzzles:v1';
export const save = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  d.done ||= {};
  if (d.set !== 2) { d.done = {}; delete d.half; delete d.last; d.set = 2; } // every stage was replaced by a harder one
  const put = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  return {
    d, put,
    win(game, stage, moves) { const g = d.done[game] ||= {}; if (!(g[stage] <= moves)) g[stage] = moves; d.last = [game, stage]; put(); },
    count: game => Object.keys(d.done[game] || {}).length
  };
})();

/* ---------- inside the brain-games app: its theme, sound and motion choices rule here too ---------- */
const LIB = 'classic-brain:v1:library';
export const home = host ? 'host' : document.documentElement.dataset.home || '';
export const lib = {
  get() { if (!home) return null; try { const v = JSON.parse(localStorage.getItem(LIB)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } },
  put(k, v) { try { localStorage.setItem(LIB, JSON.stringify({ ...this.get(), [k]: v })); } catch {} }
};
export function sync() { if (!home) return; const v = lib.get(); save.d.mute = v.muted === true; save.d.theme = v.theme === 'dark' ? 'night' : v.theme === 'light' ? 'day' : undefined; }
sync();
export const still = () => { const m = lib.get()?.motion; return m === 'reduce' || (m !== 'full' && calm.matches); };
export const buzz = p => { if (lib.get()?.haptics !== false) try { navigator.vibrate?.(p); } catch {} };

/* ---------- light and dark: the same painting, regraded once ---------- */
const root = host ? host.el : document.documentElement;
export const night = () => root.dataset.t === 'night';
export function pickTheme() {
  const sys = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  root.dataset.t = save.d.theme || (sys === 'dark' ? 'night' : 'day');
}
export function setTheme(v) { if (home) lib.put('theme', v); save.d.theme = v === 'dark' ? 'night' : 'day'; save.put(); pickTheme(); }
const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function grade(img, color) {
  const c = sheetOf(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
  return c;
}
// lantern feet [x, y] on the 430×932 stage, the reach of their light, and the sky's own colour from top to bottom
const DUSK = {
  light: { at: [[34, 742], [396, 742]], r: 300, sky: ['#39548f', '#40598f', '#4a5a86'] },
  boats: { at: [[30, 776], [400, 776]], r: 380, sky: ['#4a5f93', '#4d74ad', '#4a5f93'] },
  ropes: { at: [[36, 752], [394, 752]], r: 380, sky: ['#3d578f', '#6d74a0', '#6f7399'] },
  tide: { at: [[34, 804], [396, 804]], r: 400, sky: ['#4a5f93', '#4d74ad', '#4a5f93'] },
  mosaic: { at: [[30, 768], [400, 768]], r: 330, k: .5, sky: ['#4d5d92', '#5c679a', '#535c8e'] },
  sky: { at: [[24, 764], [406, 764]], r: 480, sky: ['#4f629a', '#6a76a5', '#606a98'] },
  zellige: { at: [[24, 772], [406, 772]], r: 520, sky: ['#5a6ca0', '#737fab', '#676f9a'] }
};
function dusk(img, lamp, game) {
  const D = DUSK[game], c = sheetOf(img.width, img.height), g = c.getContext('2d'), q = img.width / ART_W, X = x => (x - ART_X) * q, m = sheetOf(img.width >> 2, img.height >> 2), l = m.getContext('2d');
  const sky = l.createLinearGradient(0, 0, 0, m.height); D.sky.forEach((v, i) => sky.addColorStop(i / 2, v)); l.fillStyle = sky; l.fillRect(0, 0, m.width, m.height); l.globalCompositeOperation = 'lighter';
  for (const [x, y] of D.at) { const u = X(x) / 4, v = (y - 44) * q / 4, r = D.r * q / 4, a = l.createRadialGradient(u, v, 0, u, v, r); const K = D.k || 1; a.addColorStop(0, `rgba(255,190,104,${.95 * K})`); a.addColorStop(.18, `rgba(255,176,92,${.62 * K})`); a.addColorStop(.5, `rgba(236,146,80,${.24 * K})`); a.addColorStop(1, 'rgba(210,120,70,0)'); l.fillStyle = a; l.fillRect(0, 0, m.width, m.height); }
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
  for (const [x, y] of D.at) { const w = 32 * q, h = w * lamp.height / lamp.width; g.fillStyle = 'rgba(6,10,20,.35)'; g.beginPath(); g.ellipse(X(x) + 3 * q, y * q - 2 * q, 15 * q, 5 * q, 0, 0, 7); g.fill(); g.drawImage(lamp, X(x) - w / 2, y * q - h, w, h); const v = y * q - h * .74, a = g.createRadialGradient(X(x), v, 0, X(x), v, 46 * q); a.addColorStop(0, 'rgba(255,214,130,.55)'); a.addColorStop(.35, 'rgba(255,186,96,.2)'); a.addColorStop(1, 'rgba(255,170,80,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = a; g.fillRect(X(x) - 50 * q, v - 50 * q, 100 * q, 100 * q); g.globalCompositeOperation = 'source-over'; }
  return c;
}
const pics = new Map(), SEA = new Set(['light', 'boats', 'ropes', 'tide']);
const load = src => { if (!pics.has(src)) pics.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pics.delete(src); no(Error(src)); }; i.src = src; })); return pics.get(src); };
export async function art(game) {
  const dark = night(), [bg, sheet, lamp, sea] = await Promise.all([load(file(`bg_${game}.webp`)), load(file(`sp_${game}.webp`)), dark ? load(file('lantern.webp')) : null, SEA.has(game) ? load(file(`water_${game}.webp`)) : null]), map = MAPS[game];
  return { bg: dark ? dusk(bg, lamp, game) : bg, sheet, dim: dark ? grade(sheet, '#a9b4d6') : sheet, sea, map };
}
/** a scene painted by code: the lantern is the only picture it needs */
export async function studio(paint, key) { const n = night(), [room, parts] = await Promise.all([load(file(`heart_${key + 1}${n ? '_n' : ''}.webp`)), load(file('sp_heart.webp'))]); return { bg: paint(n, key, null, room), parts, sheet: null, dim: null, sea: null, map: {} }; }
export function warm(game) { if (!MAPS[game]) return; for (const f of ['bg_' + game, 'sp_' + game, ...(SEA.has(game) ? ['water_' + game] : []), ...(night() ? ['lantern'] : [])]) load(file(f + '.webp')).catch(() => {}); }

/* ---------- sound: made in the browser, woken by the first touch ---------- */
export const snd = {
  ctx: null,
  // iPhones cut the sound when the page is left and may never give the same engine back: let it go, and the next touch builds a fresh one
  drop() { const c = this.ctx; this.ctx = null; this.tried = 0; try { c?.close(); } catch {} },
  wake() {
    if (save.d.mute) return;
    try {
      if (!this.ctx) {
        const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), lim = c.createDynamicsCompressor();
        lim.threshold.value = -14; lim.ratio.value = 8; this.out = c.createGain(); this.out.gain.value = { low: .28, mid: .52 }[lib.get()?.volume] || .8; this.out.connect(lim); lim.connect(c.destination);
        const n = c.sampleRate, b = this.noise = c.createBuffer(1, n, n), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
      }
      const c = this.ctx, t = performance.now(); if (c.state !== 'running') { if (this.tried && t - this.tried > 500) { this.drop(); return this.wake(); } this.tried ||= t; c.resume(); } else { this.tried = 0; if (this.seen === c && t - this.at > 900 && c.currentTime === this.pos) { this.drop(); return this.wake(); } }
      this.seen = this.ctx; this.at = t; this.pos = this.ctx.currentTime;
    } catch {}
  },
  tone(f, to, len, at = 0, type = 'sine', vol = .25) {
    if (save.d.mute || !this.ctx) return;
    const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), v = this.ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(v).connect(this.out); o.start(t); o.stop(t + len + .02);
  },
  air(f, to, len, at = 0, vol = .3, q = .8) {
    if (save.d.mute || !this.ctx) return;
    const t = this.ctx.currentTime + at, s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), v = this.ctx.createGain();
    s.buffer = this.noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(b).connect(v).connect(this.out); s.start(t, Math.random() * .3, len + .05);
  },
  // a soft continuous voice that follows a speed: stone on stone, hull through water, rope through a hand
  hum(f = 420, q = .7) {
    if (save.d.mute || !this.ctx) return { set() {}, stop() {} };
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.value = f; v.gain.value = 0; s.connect(b).connect(v).connect(this.out); s.start();
    return { set: (a, w) => { if (c !== this.ctx) return; v.gain.setTargetAtTime(a, c.currentTime, .04); if (w) b.frequency.setTargetAtTime(w, c.currentTime, .05); }, stop: () => { try { v.gain.setTargetAtTime(0, c.currentTime, .05); s.stop(c.currentTime + .35); } catch {} } };
  },
  wood(v = 1) { this.tone(196, 96, .12, 0, 'triangle', .36 * v); this.tone(640, 420, .035, 0, 'triangle', .1 * v); this.air(1100, 420, .06, 0, .2 * v); },
  rock(v = 1) { this.air(1900, 520, .07, 0, .34 * v); this.tone(150, 84, .1, 0, 'triangle', .3 * v); this.air(1200, 300, .28, .03, .2 * v, .5); },
  sand(v = 1) { this.air(2400, 700, .3, 0, .2 * v, .5); this.tone(110, 78, .12, 0, 'sine', .26 * v); },
  swell() { this.air(260, 620, .5, 0, .13, .5); this.air(620, 240, .55, .32, .1, .5); },
  tap(n = 0, v = 1) { const f = 620 * 2 ** (n % 8 / 14); this.tone(f, f * .72, .05, 0, 'triangle', .2 * v); this.tone(f * 2.7, f * 2.2, .025, 0, 'sine', .07 * v); this.air(2700, 1400, .035, 0, .2 * v); },
  chime(n = 0, v = 1) { const f = [523, 587, 659, 784, 880, 988, 1175][n % 7]; this.tone(f, f, .5, 0, 'sine', .16 * v); this.tone(f * 2.01, f * 2, .34, 0, 'sine', .07 * v); this.tone(f * 3.98, f * 3.95, .12, 0, 'sine', .035 * v); },
  hinge(open) { this.air(open ? 900 : 1300, open ? 1500 : 700, .12, 0, .13, 3); this.tone(open ? 210 : 260, open ? 250 : 170, .1, 0, 'triangle', .14); this.tone(180, 110, .07, open ? .16 : .13, 'triangle', .28); this.air(1000, 500, .05, open ? .16 : .13, .16); },
  strain() { this.tone(150, 212, .14, 0, 'sawtooth', .035); this.air(700, 1300, .16, 0, .12, 2); },
  glass() { this.tone(1250, 1180, .16, 0, 'sine', .16); this.tone(2600, 2500, .08, 0, 'sine', .05); this.air(3000, 2200, .05, 0, .12); },
  glide(len) { this.air(420, 1000, Math.max(.16, len), 0, .24, .6); this.air(1500, 2600, Math.max(.14, len * .8), .02, .06, .8); },
  bump() { this.tone(170, 90, .13, 0, 'triangle', .42); this.air(700, 300, .09, 0, .25); },
  rope(n) { const f = 196 * 2 ** ((n % 12) / 16); this.air(1300 + n % 5 * 120, 800, .07, 0, .16, 1.6); this.tone(f, f * .94, .06, 0, 'triangle', .1); },
  knot() { this.strain(); this.wood(.8); this.tone(392, 392, .22, .07, 'triangle', .15); this.tone(587, 587, .32, .15, 'triangle', .14); },
  // the lighthouse machine
  valve() { this.air(1500, 2600, .16, 0, .09, 7); this.tone(310, 430, .13, 0, 'triangle', .07); this.tone(150, 110, .08, .1, 'triangle', .22); },
  glug(f = 0) { const v = 190 + f * 330; this.tone(v, v * 1.5, .085, 0, 'sine', .2); this.tone(v * .62, v * .9, .11, .02, 'sine', .12); this.air(500 + f * 500, 900 + f * 700, .06, .01, .05, 3); },
  suck() { this.air(700, 260, .22, 0, .16, 2); this.tone(240, 120, .14, .02, 'sine', .12); },
  clack() { this.tone(118, 74, .16, 0, 'triangle', .4); this.air(2400, 900, .05, 0, .3); this.tone(1480, 1400, .3, .01, 'sine', .045); this.tone(2210, 2130, .22, .01, 'sine', .03); },
  bell() { for (const t of [0, .26, .7, .96]) { this.tone(1318, 1310, .7, t, 'sine', .11); this.tone(2640, 2620, .4, t, 'sine', .05); this.tone(3950, 3900, .16, t, 'sine', .025); this.air(4200, 3000, .02, t, .1); } },
  steam() { this.air(5200, 2400, .7, 0, .2, .7); this.air(1500, 700, .5, .02, .08, .6); },
  radio(m, end) { this.air(2300, 1500, end, 0, .045, .4); this.air(900, 1300, end * .8, .1, .03, 2); for (const [p, q] of m) { this.tone(690, 690, q - p, p, 'sine', .13); this.tone(1380, 1378, q - p, p, 'sine', .02); } },
  rust() { this.tone(540, 760, .34, .02, 'sawtooth', .022); this.tone(548, 742, .34, .02, 'sine', .05); this.air(1900, 2700, .36, 0, .08, 5); this.tone(90, 70, .2, .3, 'triangle', .3); },
  squeak() { this.tone(980 + Math.random() * 260, 1300, .07, 0, 'sine', .035); this.air(3200, 2400, .06, 0, .05, 3); },
  cog() { this.tone(150, 74, .13, 0, 'triangle', .46); this.air(1100, 380, .07, 0, .26); this.tone(860, 820, .12, .008, 'sine', .035); },
  latch() { this.tone(96, 58, .22, .02, 'triangle', .42); this.air(700, 220, .14, .02, .26); this.tone(860, 830, .22, .03, 'sine', .035); },
  tick() { this.tone(1850, 1500, .03, 0, 'triangle', .1); this.air(4200, 2600, .025, 0, .14); },
  creak(v = 1) { this.tone(92, 121, .34, 0, 'sawtooth', .02 * v + .008); this.air(420, 760, .32, 0, .05 * v, 6); },
  step() { this.tone(74, 46, .16, 0, 'sine', .3); this.air(260, 120, .1, 0, .1); },
  thunder() { this.air(120, 52, 1.9, .25, .2, .5); this.air(300, 80, .8, .2, .06, .5); },
  gears() { for (let i = 0; i < 9; i++) { this.air(1300 - i * 40, 600, .05, i * .13, .12); this.tone(150 + i * 9, 110 + i * 7, .06, i * .13, 'triangle', .13); } [262, 330, 392, 523].forEach((f, i) => this.tone(f, f, 1.5, .5 + i * .16, 'sine', .1)); },
  horn() { for (const [f, v] of [[98, .2], [147, .12], [196, .06]]) { this.tone(f, f * .985, 1.5, 0, 'triangle', v); this.tone(f * .985, f * .93, .5, 1.42, 'triangle', v * .7); } },
  hop() { this.tone(340, 560, .11, 0, 'sine', .24); this.air(900, 400, .12, .16, .22); },
  splash() { this.air(900, 260, .3, 0, .42, .5); this.tone(260, 120, .2, 0, 'sine', .2); },
  pearl() { [988, 1319, 1568].forEach((f, i) => this.tone(f, f, .24, i * .07, 'sine', .16)); },
  stone() { this.tone(820, 610, .05, 0, 'triangle', .22); this.air(2600, 1500, .035, 0, .26); },
  shutter() { this.tone(230, 170, .08, 0, 'triangle', .34); this.air(1200, 700, .07, 0, .22); },
  slab() { this.air(420, 260, .16, 0, .42, .6); this.tone(150, 110, .12, .06, 'triangle', .3); },
  no() { this.tone(300, 210, .18, 0, 'triangle', .28); },
  win() { [523, 659, 784, 1047].forEach((f, i) => { this.tone(f, f, .5, i * .11, 'triangle', .24); this.tone(f * 2, f * 2, .3, i * .11, 'sine', .06); }); }
};
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => snd.wake(), { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) snd.drop(); }); addEventListener('pagehide', () => snd.drop());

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
  front.onpointerdown = e => { if (id !== null || !game) return; show = null; id = e.pointerId; try { front.setPointerCapture(id); } catch {} game.down?.(...at(e)); wake(); };
  front.onpointermove = e => { if (e.pointerId !== id || !game) return; for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) game.move?.(...at(v)); wake(); };
  front.onpointerup = front.onpointercancel = e => { if (e.pointerId !== id) return; id = null; game?.up?.(...at(e), e.type === 'pointercancel'); wake(); };
  addEventListener('resize', fit);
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
