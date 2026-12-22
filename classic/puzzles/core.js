// Shared base for the city puzzles: scene fitting, saving, theme, sound, particles, buttons.
export const $ = id => document.getElementById(id);
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const root = document.documentElement, calmQ = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- saving: one key, never fatal ---------- */
const KEY = 'classic-puzzles:v1';
export const save = (() => {
  let d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  d.done ||= {}; d.mid ||= {}; d.seen ||= {};
  if (d.parkSet !== 2) { delete d.done.parking; delete d.mid.parking; d.parkSet = 2; }
  if (d.windSet !== 2) { delete d.done.wind; delete d.mid.wind; d.windSet = 2; } // the first trial had a shortened red car
  const put = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  return { d, put,
    win(g, i, n) { const s = d.done[g] ||= {}; if (!(s[i] <= n)) s[i] = n; delete d.mid[g]; put(); },
    mid(g, i, state) { d.mid[g] = { i, state }; put(); },
    count: g => Object.keys(d.done[g] || {}).length };
})();

/* ---------- inside the brain-games app its own settings rule ---------- */
const LIB = 'classic-brain:v1:library';
export const home = root.dataset.home || '';
const lib = () => { if (!home) return {}; try { return JSON.parse(localStorage.getItem(LIB)) || {}; } catch { return {}; } };
export const still = () => { const m = lib().motion; return m === 'reduce' || (m !== 'full' && calmQ.matches); };
export const buzz = p => { if (lib().haptics !== false) try { navigator.vibrate?.(p); } catch {} };
export const night = () => root.dataset.t === 'night';
export function pickTheme() {
  const v = home ? lib().theme : save.d.theme, sys = root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  root.dataset.t = (v === 'dark' || v === 'light' ? v : sys) === 'dark' ? 'night' : 'day';
}
export function setTheme(v) { if (home) { try { localStorage.setItem(LIB, JSON.stringify({ ...lib(), theme: v })); } catch {} } else { save.d.theme = v; save.put(); } pickTheme(); }

const file = n => window.ART?.[n] || `art/${n}`;
/* ---------- sound: synthesised, woken by the first touch, one limiter ---------- */
const VOL = { low: .4, mid: .75, high: 1 };
export const snd = {
  ctx: null, get mute() { return home ? lib().muted === true : !!save.d.mute; },
  setMute(v) { if (home) { try { localStorage.setItem(LIB, JSON.stringify({ ...lib(), muted: v })); } catch {} } else { save.d.mute = v; save.put(); } if (this.out) this.out.gain.value = v ? 0 : VOL[lib().volume] || .85; },
  // iPhones cut the sound when the page is left and may never give the same engine back: let it go, and the next touch builds a fresh one
  drop() { const c = this.ctx; this.ctx = null; this.tried = 0; try { c?.close(); } catch {} },
  wake() { try {
    if (!this.ctx) { const c = this.ctx = new (window.AudioContext || webkitAudioContext)(), k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 8; this.out = c.createGain(); this.out.connect(k); k.connect(c.destination);
      const n = c.sampleRate; this.nb = c.createBuffer(1, n, n); const d = this.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.setMute(this.mute); }
      const c = this.ctx, t = performance.now(); if (c.state !== 'running') { if (this.tried && t - this.tried > 500) { this.drop(); return this.wake(); } this.tried ||= t; c.resume(); } else { this.tried = 0; if (this.seen === c && t - this.at > 900 && c.currentTime === this.pos) { this.drop(); return this.wake(); } }
      this.seen = this.ctx; this.at = t; this.pos = this.ctx.currentTime; } catch {} },
  tone(f, g, d, at = 0, type = 'sine', v = .25) { if (this.mute || !this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), a = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(g, t + d); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .01); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(this.out); o.start(t); o.stop(t + d + .02); },
  air(f, g, d, at = 0, v = .3, q = .8) { if (this.mute || !this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), a = this.ctx.createGain(); o.buffer = this.nb; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(g, t + d); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .015); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(b).connect(a).connect(this.out); o.start(t, Math.random() * .4, d + .05); },
  bufs: {}, // recorded or pre-rendered clips
  async clip(name) { if (!this.ctx) return null; return this.bufs[name] ||= (async () => { const u = file(name), raw = u.startsWith('data:') ? Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0)).buffer : await (await fetch(u)).arrayBuffer(); return new Promise((ok, no) => this.ctx.decodeAudioData(raw, ok, no)); })().catch(() => null); },
  async play(name, v = 1) { const b = await this.clip(name); if (!b || this.mute) return null; const o = this.ctx.createBufferSource(), a = this.ctx.createGain(); o.buffer = b; a.gain.value = v; o.connect(a).connect(this.out); o.start(); const c = this.ctx; return { stop: (s = .05) => { try { a.gain.setTargetAtTime(0, c.currentTime, s); o.stop(c.currentTime + s * 6); } catch {} } }; },
  // one continuous voice whose level follows a speed (tyres, wind, water)
  hum(kind) { let v = null, off = false; const make = () => { const c = this.ctx, o = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); o.buffer = this.nb; o.loop = true; b.type = 'bandpass'; b.Q.value = kind === 'wind' ? 1.6 : .7; b.frequency.value = kind === 'wind' ? 700 : kind === 'water' ? 950 : 420; a.gain.value = 0; o.connect(b).connect(a).connect(this.out); o.start(); v = { c, o, a, b }; };
    return { set: (n, f) => { if (off || !this.ctx || (!v && !n)) return; if (v?.c !== this.ctx) make(); v.a.gain.setTargetAtTime(n, v.c.currentTime, .05); if (f) v.b.frequency.setTargetAtTime(f, v.c.currentTime, .06); }, stop: () => { off = true; if (v) try { v.a.gain.setTargetAtTime(0, v.c.currentTime, .04); v.o.stop(v.c.currentTime + .3); } catch {} } }; },
  tap() { this.tone(520, 430, .05, 0, 'triangle', .16); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, .42, i * .11, 'triangle', .26)); }
};
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => snd.wake(), { capture: true, passive: true });
addEventListener('visibilitychange', () => { if (document.hidden) snd.drop(); }); addEventListener('pagehide', () => snd.drop());

/* ---------- the 430×932 stage; the painting is 1600 wide and the phone shows its middle 1290 ---------- */
export const pic = n => `art/${n}.webp`;
export let scale = 1;
const sc = $('sc');
export function fit() { const w = innerWidth, h = innerHeight; scale = Math.min(w / 430, h / 932); root.style.setProperty('--s', scale); sc.style.transform = `translate(${-215 * scale}px,${(h - 932 * scale) / 2}px) scale(${scale})`; fx.size(); }
addEventListener('resize', () => { if (!$('play').hidden) fit(); });
export const el = (t, c, p = sc) => { const e = document.createElement(t); if (c) e.className = c; p.append(e); return e; };
export const im = (n, x, y, w, h, p = sc) => { const e = el('img', '', p); e.src = pic(n); e.alt = ''; e.draggable = false; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; return e; };
export function scene(n) { sc.textContent = ''; const t = night() ? 'night' : 'day', b = im(`${n}_${t}`, -51.67, 0, 533.33, 932); b.id = 'bg'; $('back').style.backgroundImage = `url(${pic(`${n}_${t}`)})`; const s = el('div'); s.id = 'say'; fx.mount(); return t; }
let sayT; export function say(t, ms = 2600) { const b = $('say'); if (!b) return; b.textContent = ''; el('span', '', b).textContent = t; b.style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => { b.style.opacity = 0; }, ms); }
export function tool(icon, x, label, fn, dark, big) { const b = el('button', 'tb' + (big ? ' big' : '')); b.style.left = x + 'px'; b.ariaLabel = label; const i = el('img', '', b); i.src = `art/${dark ? 'd' : 'c'}_${icon}.svg`; i.alt = ''; b.onclick = () => { snd.wake(); fn(); }; return b; }
export function muteTool(x, dark) { const p = dark ? 'd' : 'c', b = tool(snd.mute ? 'mute' : 'sound', x, 'الصوت', () => { snd.setMute(!snd.mute); b.firstChild.src = `art/${p}_${snd.mute ? 'mute' : 'sound'}.svg`; snd.tap(); }, dark); return b; }

/* ---------- particles, drawn only while some are alive ---------- */
export const fx = {
  c: null, L: [], on: false, last: 0,
  mount() { this.L = []; this.on = false; this.c = el('canvas', 'fx'); this.size(); },
  size() { if (!this.c) return; const k = Math.min(2, (devicePixelRatio || 1) * scale); this.k = k; this.c.width = 430 * k; this.c.height = 932 * k; },
  add(o) { if (still() || this.L.length > 240) return; this.L.push({ x: 0, y: 0, vx: 0, vy: 0, g: 0, r: 3, grow: 0, life: .6, t: 0, a: 1, col: '#fff', ...o }); if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame(n => this.run(n)); } },
  burst(x, y, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (o.v || 60) * (.3 + Math.random() * .7); this.add({ ...o, x, y, vx: Math.cos(a) * v + (o.dx || 0), vy: Math.sin(a) * v + (o.dy || 0), r: (o.r || 3) * (.5 + Math.random()), life: (o.life || .6) * (.6 + Math.random() * .6), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col }); } },
  run(n) { const dt = Math.min(.04, (n - this.last) / 1000); this.last = n; const g = this.c.getContext('2d'), k = this.k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(k, 0, 0, k, 0, 0);
    this.L = this.L.filter(p => (p.t += dt / p.life) < 1); for (const p of this.L) { p.vy += p.g * dt; p.vx *= 1 - 2 * dt; p.vy *= 1 - (p.g ? .4 : 2) * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = p.a * (1 - p.t); g.fillStyle = p.col; if (p.sq) { g.save(); g.translate(p.x, p.y); g.rotate(p.t * p.sq); g.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.r * (1 + p.grow * p.t), 0, 6.283); g.fill(); } }
    if (this.L.length) requestAnimationFrame(q => this.run(q)); else { this.on = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); } },
  party(x = 215, y = 300) { this.burst(x, y, 70, { v: 260, g: 340, r: 4.5, life: 1.7, sq: 9, col: ['#f2b84b', '#d9573a', '#2f8f8c', '#fff3d6', '#7a5bb0'] }); }
};
export function glow(e, ms = 2300) { e.classList.remove('hint'); void e.offsetWidth; e.classList.add('hint'); setTimeout(() => e.classList.remove('hint'), ms); }
