// فصل الرسالة: حبر ليان بلا نقاط، والنقاط من ورقة فادي في غير مواضعها. النقاط الموضوعة على حرفين تتبادل.
import { art } from './art.mjs'; import { halo, INK } from './parts.mjs'; import { placeScene, scaled } from './place.mjs';
const X = 40, Y = 172, WORD = [[0, 1, 2], [3, 4, 5, 6], [7], [8, 9], [10, 11], [12], [13, 14]];
export const view = scaled(.955, 215, 396, 215, 401);
export function scene(g, b, api) {
  placeScene(g, b, api, 'desk', { grid: null }); g.save(); view.into(g); g.translate(215, 396); g.rotate(-.012); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 22; g.shadowOffsetY = 9; g.drawImage(art.letter_paper, -197, -262, 394, 524); g.restore();
}
/** العلامات: 1 نقطة، 2 نقطتان، 3 ثلاث، وكلها فوق. 4 نقطة تحت */
const dots = (g, k, z = 1) => { const D = 4.9 * z, one = (x, y) => { g.beginPath(); g.moveTo(x, y - D); g.lineTo(x + D, y); g.lineTo(x, y + D); g.lineTo(x - D, y); g.closePath(); g.fill(); g.stroke(); }; if (k === 1 || k === 4) one(0, 0); else { one(-D * 1.15, k === 3 ? D * .5 : 0); one(D * 1.15, k === 3 ? D * .5 : 0); if (k === 3) one(0, -D * 1.05); } };
export default function make(api) {
  const { snd } = api; let pos = [], hold = null, sel = -1, glow = null, joy = 0, ink = WORD.map(() => 0);
  const spot = (i, k) => { const [x, a, b] = api.st.seats[i]; return [X + x, Y + (k === 4 ? b + 11 : a - 11)]; }, near = (x, y, z) => { let b = -1; api.st.seats.forEach((q, i) => { const cy = Y + (q[1] + q[2]) / 2, e = Math.hypot(X + q[0] - x, Math.max(0, Math.abs(cy - y) - (q[2] - q[1]) / 2 - 8) * 1.1); if (e < z) { z = e; b = i; } }); return b; }, right = w => WORD[w].every(i => api.s[i] === api.st.goal[i]);
  const swap = (i, j) => { if (i > j) [i, j] = [j, i]; if (api.s[i] === api.s[j]) return; const s = api.s.slice(); [s[i], s[j]] = [s[j], s[i]]; [pos[i], pos[j]] = [pos[j], pos[i]]; const was = WORD.map((_, w) => right(w)); api.commit(s); snd.cut('dull', { len: .1, vol: .35, rate: 1.7 }); if (WORD.some((_, w) => right(w) && !was[w])) snd.seal(); };
  return {
    get idle() { return !hold && pos.every((p, i) => { const q = spot(i, api.s[i]); return Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5; }); }, sync(full) { hold = glow = null; sel = -1; pos = api.s.map((k, i) => spot(i, k)); if (full) { joy = 0; ink = WORD.map((_, w) => +right(w)); } }, rush() { hold = null; sel = -1; pos = api.s.map((k, i) => spot(i, k)); snd.stop(); },
    down(x, y) { if (api.over) return; glow = null; const i = near(x, y, 44); if (i < 0) { sel = -1; return; } if (sel >= 0 && sel !== i) { const j = sel; sel = -1; if (api.s[i] || api.s[j]) return swap(i, j); } if (!api.s[i]) { sel = -1; return api.say('اسحب نقاطًا إلى الحرف الذي ينقصها', 2200); } hold = { i, x, y, sx: x, sy: y, far: 0, to: i }; }, move(x, y) { if (!hold) return; hold.x = x; hold.y = y; hold.far = Math.max(hold.far, Math.hypot(x - hold.sx, y - hold.sy)); hold.to = near(x, y - 14, 60); },
    up() { if (!hold) return; const h = hold; hold = null; if (h.far < 9) { sel = sel === h.i ? -1 : h.i; return; } sel = -1; if (h.to >= 0 && h.to !== h.i) swap(h.i, h.to); },
    tick(dt) { let on = !!(hold || glow || sel >= 0); if (glow && performance.now() - glow.t > 3600) glow = null; pos.forEach((p, i) => { const q = hold?.i === i && hold.far > 8 ? [hold.x, hold.y - 34] : spot(i, api.s[i]), e = 1 - Math.exp(-dt * 20); for (const n of [0, 1]) { const d = q[n] - p[n]; if (Math.abs(d) > .2) { p[n] += d * e; on = true; } else p[n] = q[n]; } }); ink.forEach((a, w) => { const t = +right(w); if (Math.abs(a - t) > .01) { ink[w] += (t - a) * Math.min(1, dt * 6); on = true; } }); if (api.over && joy < 1) { joy = Math.min(1, joy + dt * .8); on = true; } return on; },
    async play([i, j]) { swap(i, j); await new Promise(q => setTimeout(q, 430)); }, glow(m) { glow = { m, t: performance.now() }; },
    draw(g, now, line) { line();
      const st = api.st, i = art.letters; g.drawImage(i, X, Y, i.width / 3, i.height / 3); if (joy) halo(g, 215, 390, 260, '255,214,130', .28 * joy);
      WORD.forEach((w, k) => { if (ink[k] < .02) return; const xs = w.map(n => st.seats[n][0]), y = Y + Math.max(...w.map(n => st.seats[n][2])) + 22; g.save(); g.globalAlpha = ink[k]; g.strokeStyle = '#c08a2c'; g.lineWidth = 3; g.lineCap = 'round'; const a = X + Math.min(...xs) - 18, b = X + Math.max(...xs) + 18; g.beginPath(); g.moveTo(b, y); g.quadraticCurveTo((a + b) / 2, y + 5, b + (a - b) * ink[k], y); g.stroke(); g.restore(); });
      st.seats.forEach((q, n) => { const hot = hold && hold.far > 8 && hold.to === n || glow?.m.includes(n) || sel === n; if (!hot) return; const cy = Y + (q[1] + q[2]) / 2, z = (q[2] - q[1]) / 2 + 17; g.fillStyle = 'rgba(255,205,80,.35)'; g.strokeStyle = '#c67a12'; g.lineWidth = 2.6; g.beginPath(); g.roundRect(X + q[0] - 17, cy - z, 34, z * 2, 15); g.fill(); g.stroke(); });
      g.lineJoin = 'round'; api.s.forEach((k, n) => { if (!k) return; const up = hold?.i === n && hold.far > 8, w = WORD.findIndex(a => a.includes(n)), z = (up ? 1.45 : 1) + (glow?.m.includes(n) ? Math.sin(now / 150) * .14 : 0); g.save(); g.translate(...pos[n]); g.fillStyle = ink[w] > .5 && !up ? '#3a1f0c' : '#1d6f9c'; g.strokeStyle = ink[w] > .5 && !up ? '#3a1f0c' : '#0d3b57'; g.lineWidth = 1.2; dots(g, k, z); g.restore(); });
    }
  };
}
