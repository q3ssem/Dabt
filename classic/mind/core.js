// The base all mind games stand on: one canvas, light and dark, sound, saving, the clock.
export const VW = 430, VH = 932;
export const $ = id => document.getElementById(id), root = document.documentElement;
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export const ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t)), out = t => 1 - (1 - clamp(t, 0, 1)) ** 3;

/* ---------- saving ---------- */
const KEY = 'mind-games:v1', LIB = 'classic-brain:v1:library';
const read = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const home = root.dataset.home || '';
export const save = { d: read(KEY), put() { write(KEY, this.d); }, best(game, stage) { return this.d.done?.[game]?.[stage] || 0; }, win(game, stage, stars) { const g = (this.d.done ||= {})[game] ||= {}; g[stage] = Math.max(g[stage] || 0, stars); this.put(); }, count(game) { return Object.keys(this.d.done?.[game] || {}).length; } };
// inside the library its theme and sound rule; alone, our own do
export const pref = { get(k) { return home ? read(LIB)[k] : save.d[k]; }, set(k, v) { if (home) write(LIB, { ...read(LIB), [k]: v }); else { save.d[k] = v; save.put(); } } };
export const night = () => root.dataset.t === 'night';
export function pickTheme() { const v = pref.get('theme'), sys = root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); root.dataset.t = (v || sys) === 'dark' ? 'night' : 'day'; }
export const setTheme = v => { pref.set('theme', v); pickTheme(); };
const slow = matchMedia('(prefers-reduced-motion:reduce)');
export const calm = () => { const m = pref.get('motion'); return m === 'reduce' || (m !== 'full' && slow.matches); };
export const buzz = p => { if (pref.get('haptics') !== false) try { navigator.vibrate?.(p); } catch {} };

/* ---------- sound, made here and woken by a touch ---------- */
export const snd = {
  ctx: null, get mute() { return pref.get('muted') === true; }, setMute(v) { pref.set('muted', v); if (v) this.drop(); else this.wake(); },
  drop() { const c = this.ctx; this.ctx = null; this.tried = 0; try { c?.close(); } catch {} },
  wake() {
    if (this.mute) return;
    try {
      if (!this.ctx) { const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), l = c.createDynamicsCompressor(); l.threshold.value = -14; l.ratio.value = 8; this.out = c.createGain(); this.out.gain.value = .8; this.out.connect(l); l.connect(c.destination); const n = c.sampleRate, b = this.noise = c.createBuffer(1, n, n), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; }
      const c = this.ctx, t = performance.now(); if (c.state !== 'running') { if (this.tried && t - this.tried > 500) { this.drop(); return this.wake(); } this.tried ||= t; c.resume(); } else { this.tried = 0; if (this.seen === c && t - this.at > 900 && c.currentTime === this.pos) { this.drop(); return this.wake(); } }
      this.seen = this.ctx; this.at = t; this.pos = this.ctx.currentTime;
    } catch {}
  },
  tone(f, to, len, at = 0, type = 'sine', vol = .25) { if (this.mute || !this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), v = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(this.out); o.start(t); o.stop(t + len + .02); },
  air(f, to, len, at = 0, vol = .3, q = .8) { if (this.mute || !this.ctx) return; const t = this.ctx.currentTime + at, s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), v = this.ctx.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(v).connect(this.out); s.start(t, Math.random() * .3, len + .05); },
  tap() { this.tone(620, 450, .05, 0, 'triangle', .18); this.air(2700, 1400, .035, 0, .16); },
  wood(v = 1) { this.tone(196, 96, .12, 0, 'triangle', .36 * v); this.air(1100, 420, .06, 0, .2 * v); },
  no() { this.tone(300, 210, .18, 0, 'triangle', .26); this.tone(226, 168, .2, .09, 'triangle', .2); },
  chime(n = 0) { const f = [523, 587, 659, 784, 880, 988, 1175, 1319][n % 8]; this.tone(f, f, .55, 0, 'sine', .17); this.tone(f * 2.01, f * 2, .34, 0, 'sine', .07); this.tone(f * 3.98, f * 3.95, .12, 0, 'sine', .03); },
  win() { [523, 659, 784, 1047].forEach((f, i) => { this.tone(f, f, .6, i * .12, 'triangle', .22); this.tone(f * 2, f * 2, .32, i * .12, 'sine', .06); }); }
};
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => snd.wake(), { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) snd.drop(); }); addEventListener('pagehide', () => snd.drop());

/* ---------- the stage: a 430 by 932 world, fitted to any screen; the game may paint past its edges ---------- */
export const view = { s: 1, x: 0, y: 0, k: 1, w: VW, h: VH, L: 0, R: VW, T: 0, B: VH };
export function stage(cv) {
  const g = cv.getContext('2d'); let game = null, raf = 0, last = 0, id = null;
  function fit() { const w = innerWidth, h = innerHeight; view.k = Math.min(3, Math.max(1.5, devicePixelRatio || 1)); view.s = Math.min(w / VW, h / VH); view.x = (w - VW * view.s) / 2; view.y = (h - VH * view.s) / 2; view.w = w; view.h = h; view.L = -view.x / view.s; view.R = VW - view.L; view.T = -view.y / view.s; view.B = VH - view.T; cv.width = Math.round(w * view.k); cv.height = Math.round(h * view.k); for (const [k, v] of [['--s', view.s], ['--ox', view.x + 'px'], ['--oy', view.y + 'px']]) root.style.setProperty(k, v); game?.fit?.(); wake(); }
  function frame(now) { raf = 0; if (!game) return; const quiet = !hot && !dirty; if (quiet && now - last < 32) { raf = requestAnimationFrame(frame); return; } const dt = Math.min(.045, (now - last) / 1000 || .016); last = now; dirty = false; const q = view.k * view.s; g.setTransform(q, 0, 0, q, view.k * view.x, view.k * view.y); hot = !!game.draw(g, now, dt); if (hot || dirty || (game.idle && !calm())) raf ||= requestAnimationFrame(frame); }
  let hot = false, dirty = false; const wake = () => { dirty = true; raf ||= requestAnimationFrame(frame); }, at = e => [(e.clientX - view.x) / view.s, (e.clientY - view.y) / view.s];
  cv.onpointerdown = e => { if (!game) return; if (game.multi) { try { cv.setPointerCapture(e.pointerId); } catch {} game.down?.(...at(e), e.pointerId); return wake(); } if (id !== null) return; id = e.pointerId; try { cv.setPointerCapture(id); } catch {} game.down?.(...at(e)); wake(); };
  cv.onpointermove = e => { if (!game) return; if (game.multi) { if (e.buttons || e.pressure) game.move?.(...at(e), e.pointerId); return wake(); } if (e.pointerId !== id) return; game.move?.(...at(e)); wake(); };
  cv.onpointerup = cv.onpointercancel = e => { if (game?.multi) { game.up?.(...at(e), e.pointerId); return wake(); } if (e.pointerId !== id) return; id = null; game?.up?.(...at(e), e.type === 'pointercancel'); wake(); };
  addEventListener('resize', fit); fit();
  return { g, wake, fit, open(v) { game?.close?.(); game = v; id = null; hot = false; fit(); }, close() { game?.close?.(); game = null; id = null; } };
}

/* ---------- small bits that fly: sparks, dust, smoke ---------- */
export function bits() {
  let a = []; return {
    add(x, y, n, o = {}) { if (calm() || a.length > 260) return; for (let i = 0; i < n; i++) { const q = (o.dir ?? 0) + (Math.random() - .5) * (o.arc ?? 6.283), v = (o.v || 60) * (.35 + Math.random() * .65); a.push({ x: x + (Math.random() - .5) * (o.w || 0), y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, g: o.g || 0, r: (o.r || 2.6) * (.55 + Math.random() * .8), grow: o.grow || 0, life: (o.life || .6) * (.6 + Math.random() * .6), t: 0, o: o.o || .9, star: o.star, col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col || '#fff' }); } },
    draw(g, dt) { if (!a.length) return false; a = a.filter(p => (p.t += dt / p.life) < 1); for (const p of a) { p.vy += p.g * dt; p.vx *= 1 - 1.8 * dt; if (!p.g) p.vy *= 1 - 1.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = (1 - p.t) * p.o; g.fillStyle = p.col; if (p.star) { const s = p.r * (1 - p.t * .5) * 1.8; g.save(); g.translate(p.x, p.y); g.rotate(p.t * 2); star(g, s); g.fill(); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.r * (1 + p.grow * p.t), 0, 7); g.fill(); } } g.globalAlpha = 1; return true; }
  };
}
export const star = (g, s) => { g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? s * .3 : s, u = i * Math.PI / 4; g.lineTo(Math.cos(u) * q, Math.sin(u) * q); } g.closePath(); };
