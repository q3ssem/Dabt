// أثاث البيتين واقفًا، ببندوله وعقارب ساعته.
import { art } from './art.mjs'; import MAP from './art/home.mjs';
const tone = new Map();
/** نسخة الليل من القطعة: تعتيم دافئ بحدودها، يُحسب مرة */
export const pic = (n, nt) => { const k = n + (nt ? '_n' : ''); if (tone.has(k)) return tone.get(k); const [x, y, w, h] = MAP[n].b, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(art.home, x, y, w, h, 0, 0, w, h); if (nt) { q.globalCompositeOperation = 'multiply'; q.fillStyle = NIGHT; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(art.home, x, y, w, h, 0, 0, w, h); } tone.set(k, c); return c; };
export const NIGHT = 'rgb(206,184,190)';
/** نقطة داخل القطعة (نسبة) على اللوح */
const on = (q, u, v) => [q.x + (q.flip ? .5 - u : u - .5) * q.w, q.y - q.h + v * q.h];
export const soft = (g, x, y, a, b, k) => { g.save(); g.translate(x, y); g.scale(1, b / a); const q = g.createRadialGradient(0, 0, a * .35, 0, 0, a); q.addColorStop(0, `rgba(24,10,2,${k})`); q.addColorStop(1, 'rgba(24,10,2,0)'); g.fillStyle = q; g.fillRect(-a, -a, a * 2, a * 2); g.restore(); };
/** قطعة واقفة من بيت ليان أو فادي، ببندولها وعقارب ساعتها */
export function stand(g, n, p, now, api) {
  const I = pic(n, api.night); g.save(); g.translate(p.x, p.y); if (p.flip) g.scale(-1, 1); g.drawImage(I, -p.w / 2, -p.h, p.w, p.h); g.restore();
  for (const q of MAP[n].p) { if (q[0] === 'p') { const [x, y] = on(p, q[1], q[2]), [, y2] = on(p, q[3], q[4]), l = y2 - y, a = api.calm.matches ? 0 : Math.sin(now / 1000 * Math.PI * .7) * .1, u = x + Math.sin(a) * l, v = y + Math.cos(a) * l, R = q[5] * p.w; g.strokeStyle = '#c98d35'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); const z = g.createRadialGradient(u - R * .3, v - R * .3, 0, u, v, R); z.addColorStop(0, '#ffe59a'); z.addColorStop(.7, '#d2922f'); z.addColorStop(1, '#7a4a14'); g.fillStyle = z; g.beginPath(); g.arc(u, v, R, 0, 7); g.fill(); }
    if (q[0] === 'c') { const [x, y] = on(p, q[1], q[2]), R = q[3] * p.w, D = new Date(); g.strokeStyle = '#3a1c0a'; g.lineCap = 'round'; for (const [a, z, w] of [[(D.getHours() % 12 + D.getMinutes() / 60) / 12, .55, 1.7], [D.getMinutes() / 60, .85, 1.1]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a * Math.PI * 2) * R * z, y - Math.cos(a * Math.PI * 2) * R * z); g.stroke(); } } }
}
