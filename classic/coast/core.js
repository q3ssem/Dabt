// Shared base: pictures, light and dark, sound, saving, the drawing loop.
import { MAPS } from './art/maps.js';
export const VW = 430, VH = 932, ART_W = 620, ART_X = -95;
export const $ = id => document.getElementById(id);
export const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

/* ---------- saving: one key, never fatal ---------- */
const KEY = 'coast-puzzles:v1';
export const save = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  d.done ||= {};
  const put = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  return {
    d, put,
    win(game, stage, moves) { const g = d.done[game] ||= {}; if (!(g[stage] <= moves)) g[stage] = moves; d.last = [game, stage]; put(); },
    count: game => Object.keys(d.done[game] || {}).length
  };
})();

/* ---------- inside the brain-games app: its theme, sound and motion choices rule here too ---------- */
const LIB = 'classic-brain:v1:library';
export const home = document.documentElement.dataset.home || '';
export const lib = {
  get() { if (!home) return null; try { const v = JSON.parse(localStorage.getItem(LIB)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } },
  put(k, v) { try { localStorage.setItem(LIB, JSON.stringify({ ...this.get(), [k]: v })); } catch {} }
};
if (home) { const v = lib.get(); save.d.mute = v.muted === true; save.d.theme = v.theme === 'dark' ? 'night' : v.theme === 'light' ? 'day' : undefined; }
export const still = () => { const m = lib.get()?.motion; return m === 'reduce' || (m !== 'full' && calm.matches); };
export const buzz = p => { if (lib.get()?.haptics !== false) try { navigator.vibrate?.(p); } catch {} };

/* ---------- light and dark: the same painting, regraded once ---------- */
const root = document.documentElement;
export const night = () => root.dataset.t === 'night';
export function pickTheme() {
  const host = root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  root.dataset.t = save.d.theme || (host === 'dark' ? 'night' : 'day');
}
function grade(img, color) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
  return c;
}
const pics = new Map();
const load = src => { if (!pics.has(src)) pics.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pics.delete(src); no(Error(src)); }; i.src = src; })); return pics.get(src); };
export async function art(game) {
  const [bg, sheet] = await Promise.all([load(`art/bg_${game}.webp`), load(`art/sp_${game}.webp`)]);
  const dark = night(), map = MAPS[game];
  return { bg: dark ? grade(bg, '#5a76ac') : bg, sheet, dim: dark ? grade(sheet, '#93a8d2') : sheet, map };
}
export function warm(game) { load(`art/bg_${game}.webp`).catch(() => {}); load(`art/sp_${game}.webp`).catch(() => {}); }

/* ---------- sound: made in the browser, woken by the first touch ---------- */
export const snd = {
  ctx: null,
  wake() {
    if (save.d.mute) return;
    try {
      if (!this.ctx) {
        const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), lim = c.createDynamicsCompressor();
        lim.threshold.value = -14; lim.ratio.value = 8; this.out = c.createGain(); this.out.gain.value = { low: .28, mid: .52 }[lib.get()?.volume] || .8; this.out.connect(lim); lim.connect(c.destination);
        const n = c.sampleRate, b = this.noise = c.createBuffer(1, n, n), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state !== 'running') this.ctx.resume();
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
  glass() { this.tone(1250, 1180, .16, 0, 'sine', .16); this.tone(2600, 2500, .08, 0, 'sine', .05); this.air(3000, 2200, .05, 0, .12); },
  glide(len) { this.air(500, 1300, Math.max(.16, len), 0, .3); },
  bump() { this.tone(170, 90, .13, 0, 'triangle', .42); this.air(700, 300, .09, 0, .25); },
  rope(n) { const f = 300 * 2 ** ((n % 12) / 12); this.tone(f, f * .97, .09, 0, 'triangle', .15); this.air(1500, 900, .05, 0, .12); },
  knot() { this.tone(392, 392, .12, 0, 'triangle', .24); this.tone(587, 587, .2, .08, 'triangle', .22); },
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
document.addEventListener('visibilitychange', () => { if (!document.hidden && snd.ctx) snd.wake(); });

/* ---------- the board: one painted backdrop, one moving layer ---------- */
export function board(back, front) {
  let party = 0, petals = [], pack = null, game = null, raf = 0, dirty = false, sc = 1, ox = 0, oy = 0, k = 1;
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
  function frame(now) {
    raf = 0; if (!game) return; dirty = false;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, front.width, front.height); g.setTransform(k * sc, 0, 0, k * sc, k * ox, k * oy);
    let live = game.draw(g, now); if (party) live = shower(now) || live; if (live || dirty) wake();
  }
  function shower(now) { // bougainvillea petals drift over the finished board
    const t = (now - party) / 1000; if (t > 3.2) { party = 0; return false; }
    for (const p of petals) { const y = p.y + t * p.v, x = p.x + Math.sin(t * p.w + p.f) * 22; if (y < -20 || y > VH + 20) continue; g.save(); g.translate(x, y); g.rotate(t * p.r + p.f); g.scale(1, .45 + .55 * Math.abs(Math.sin(t * p.w + p.f))); g.globalAlpha = Math.min(1, (3.2 - t) * 2); g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.s); g.quadraticCurveTo(p.s, -p.s * .2, 0, p.s); g.quadraticCurveTo(-p.s, -p.s * .2, 0, -p.s); g.fill(); g.restore(); }
    g.globalAlpha = 1; return true;
  }
  function wake() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); }
  const at = e => [(e.clientX - ox) / sc, (e.clientY - oy) / sc];
  let id = null;
  front.onpointerdown = e => { if (id !== null || !game) return; id = e.pointerId; try { front.setPointerCapture(id); } catch {} game.down?.(...at(e)); wake(); };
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
  return {
    g, put, wake, fit,
    cheer() { if (still()) return; party = performance.now(); petals = Array.from({ length: 46 }, (_, i) => ({ x: Math.random() * VW, y: -30 - Math.random() * 420, v: 260 + Math.random() * 190, w: 2 + Math.random() * 2.5, r: Math.random() * 3 - 1.5, f: Math.random() * 6, s: 6 + Math.random() * 6, c: ['#e0567f', '#d8487a', '#f4a6bf', '#f0b23a'][i % 4] })); wake(); },
    open(p, make) { party = 0; pack = p; fit(); game = make; wake(); }, close() { game = null; id = null; },
    get pack() { return pack; }
  };
}
