// city/1: the base of the city puzzles. A 430×932 stage of painted pieces, its buttons, its one-line voice and its flying dust.
import { snd } from './voices.js'; import { key, turn } from '../../keys/1.js';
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
export function scene(n, t = night() ? 'night' : 'day') { sc.textContent = ''; const b = im(`${n}_${t}`, -51.67, 0, 533.33, 932); b.id = 'bg'; $('back').style.backgroundImage = `url(${door.url(pic(`${n}_${t}`))})`; const s = el('div'); s.id = 'say'; fx.mount(); return t; }
let sayT; export function say(t, ms = 2600) { const b = $('say'); if (!b) return; b.textContent = ''; el('span', '', b).textContent = t; b.style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => { b.style.opacity = 0; }, ms); }
/** a painted key x points from the left; from the second one on they stand on the wooden tray */
export function tool(icon, x, label, fn, _, big) { if (sc.querySelector('.tb') && !sc.querySelector('.tray')) el('div', 'tray').style.zIndex = 19; const b = el('button', 'tb' + (big ? ' big' : '')); b.style.left = (root.hasAttribute('data-left') ? 430 - x : x) + 'px'; b.ariaLabel = label; b.innerHTML = key(icon); b.onclick = () => { snd.wake(); fn(); }; return b; }
export function muteTool(x) { const b = tool(snd.mute ? 'mute' : 'sound', x, 'الصوت', () => { snd.setMute(!snd.mute); turn(b, snd.mute ? 'mute' : 'sound'); snd.tap(); }); return b; }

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
