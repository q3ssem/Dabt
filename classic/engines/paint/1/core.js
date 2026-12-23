// paint/1: the base of the painted games. One canvas of 430 by 932, day and night, small bits that fly. Its choices come through the door.
import { snd } from '../../sound/1.js';
export { snd }; export { clamp, mix, ease, out } from '../../math/1.js';
import { clamp } from '../../math/1.js';
const door = self.door;
export const VW = 430, VH = 932;
export const $ = id => document.getElementById(id), root = document.documentElement;
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const night = () => root.dataset.t === 'night';
export function pickTheme() { root.dataset.t = door.settings.theme === 'dark' ? 'night' : 'day'; }
export const calm = () => door.settings.calm === true;
export const buzz = p => { if (door.settings.haptics !== false) try { navigator.vibrate?.(p); } catch {} };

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
