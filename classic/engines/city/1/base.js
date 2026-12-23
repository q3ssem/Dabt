// city/1: the base of the city puzzles. A 430×932 stage of painted pieces, its buttons, its one-line voice and its flying dust.
import { snd } from './voices.js';
const door = self.door, root = document.documentElement;
export { snd };
export const $ = id => document.getElementById(id);
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const still = () => door.settings.calm === true;
export const buzz = p => { if (door.settings.haptics !== false) try { navigator.vibrate?.(p); } catch {} };
export const night = () => root.dataset.t === 'night';
export function pickTheme() { root.dataset.t = door.settings.theme === 'dark' ? 'night' : 'day'; }

/* ---------- the 430×932 stage; the painting is 1600 wide and the phone shows its middle 1290 ---------- */
export const pic = n => `art/${n}.webp`;
export let scale = 1;
export const sc = Object.assign(document.createElement('div'), { id: 'sc' }); // made here, so that it is there whichever file the phone reads first
export function fit() { const w = innerWidth, h = innerHeight; scale = Math.min(w / 430, h / 932); root.style.setProperty('--s', scale); sc.style.transform = `translate(${-215 * scale}px,${(h - 932 * scale) / 2}px) scale(${scale})`; fx.size(); }
addEventListener('resize', () => { if (!$('play').hidden) fit(); });
export const el = (t, c, p = sc) => { const e = document.createElement(t); if (c) e.className = c; p.append(e); return e; };
export const im = (n, x, y, w, h, p = sc) => { const e = el('img', '', p); e.src = pic(n); e.alt = ''; e.draggable = false; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; return e; };
export function scene(n) { sc.textContent = ''; const t = night() ? 'night' : 'day', b = im(`${n}_${t}`, -51.67, 0, 533.33, 932); b.id = 'bg'; $('back').style.backgroundImage = `url(${door.url(pic(`${n}_${t}`))})`; const s = el('div'); s.id = 'say'; fx.mount(); return t; }
let sayT; export function say(t, ms = 2600) { const b = $('say'); if (!b) return; b.textContent = ''; el('span', '', b).textContent = t; b.style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => { b.style.opacity = 0; }, ms); }
const SIGN = { back: 'M61 19 31 48l30 29', hint: 'M34 69v-5c0-7-13-12-13-29a27 27 0 0 1 54 0c0 17-13 22-13 29v5 M34 70h28 M38 79h20 M44 87h8', launch: 'M11 31 85 8 65 83 44 52z M44 52 85 8 M44 52l-5 25-10-15 M16 83l12-11', mute: 'M13 38h16l21-16v52L29 58H13z M64 37l19 22 M83 37 64 59', reset: 'M72 27A30 30 0 1 0 78 59 M77 13v23H54', sound: 'M13 38h16l21-16v52L29 58H13z M63 35q14 13 0 26 M73 24q25 24 0 48', undo: 'M39 20 17 41l22 22 M19 41h34c16 0 25 10 25 22 0 10-8 18-22 18', water: 'M48 9C33 29 20 43 20 60a28 28 0 0 0 56 0C76 43 63 29 48 9Z M30 61c5 5 13 8 19 8 7 0 13-2 18-6' };
/** the drawn button marks: light ones for a dark ground, dark ones for a light ground */
export const mark = (n, dark) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${SIGN[n]}" stroke="${dark ? '#f7e9ca' : '#513a2a'}" stroke-width="8"/><path d="${SIGN[n]}" stroke="${dark ? '#5a3b28' : '#f9edce'}" stroke-width="5.2"/></svg>`);
export function tool(icon, x, label, fn, dark, big) { const b = el('button', 'tb' + (big ? ' big' : '')); b.style.left = (root.hasAttribute('data-left') ? 430 - x : x) + 'px'; b.ariaLabel = label; const i = el('img', '', b); i.src = mark(icon, dark); i.alt = ''; b.onclick = () => { snd.wake(); fn(); }; return b; }
export function muteTool(x, dark) { const b = tool(snd.mute ? 'mute' : 'sound', x, 'الصوت', () => { snd.setMute(!snd.mute); b.firstChild.src = mark(snd.mute ? 'mute' : 'sound', dark); snd.tap(); }, dark); return b; }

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
