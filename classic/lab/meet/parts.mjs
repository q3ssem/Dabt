// موعد عند الشق: رسم مشترك بين الفصول. الغرفتان، والشخصيتان والذكريات من الكود مؤقتًا حتى يصل رسمهما.
import * as R from './rules.mjs'; import { at as img, cast, backdrop } from './art.mjs';
export const C = 50, X0 = 40, TOP = [130, 412], INK = '#3a2210', DN = nt => nt ? '_night' : '_day', xy = (r, c) => [X0 + (c % R.W + .5) * C, TOP[r] + ((c / R.W | 0) + .5) * C];
/** أي غرفة وخانة تحت الإصبع، أو فراغ */
export const cellAt = (x, y) => { for (const r of [0, 1]) { const a = Math.floor((x - X0) / C), b = Math.floor((y - TOP[r]) / C); if (a >= 0 && b >= 0 && a < R.W && b < R.H) return [r, b * R.W + a]; } return null; };
export const wallName = (r, c, k) => `wall_${'ab'[r]}${r ? 1 + (c * 5 + (c / R.W | 0) * 2 + k) % 4 : [1, 3, 4][(c * 5 + (c / R.W | 0) + k) % 3]}`;
export const block = (g, n, x, y) => { cast(g, n, x + 3, y + 5, { ax: 25, ay: 33, a: .5 }); img(g, n, x, y, { ax: 25, ay: 33 }); };
const line = (g, nt, x0, y0, w, h) => { g.strokeStyle = nt ? 'rgba(255,255,255,.12)' : 'rgba(60,35,10,.17)'; g.lineWidth = 1; g.beginPath(); for (let x = C; x < w; x += C) { g.moveTo(x0 + x, y0); g.lineTo(x0 + x, y0 + h); } for (let y = C; y < h; y += C) { g.moveTo(x0, y0 + y); g.lineTo(x0 + w, y0 + y); } g.stroke(); };
/** خلفية مكان الفصل: البيتان أو المختبر أو الحديقة */
export const wall = (g, b, api) => backdrop(g, ({ light: 'bg_lab', photo: 'bg_lab', thread: 'bg_garden' }[api.st.kind] || 'bg') + DN(api.night), b);
/** ضوء الليل: مصباح في بيت ليان، وقمر في بيت فادي */
const lamp = (g, r, x, y, w, h) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalCompositeOperation = 'soft-light'; const q = g.createRadialGradient(x + (r ? 290 : 80), y + 40, 10, x + (r ? 250 : 110), y + 90, 330); q.addColorStop(0, r ? 'rgba(205,235,255,1)' : 'rgba(255,205,110,1)'); q.addColorStop(.55, r ? 'rgba(150,200,255,.55)' : 'rgba(255,150,50,.6)'); q.addColorStop(1, 'rgba(10,10,30,.25)'); g.fillStyle = q; g.fillRect(x, y, w, h); g.restore(); };
/** الغرفتان. walls يرسم الجدران ثابتة لمن لا يمشي بينها */
export function rooms(g, b, api, walls) {
  const nt = api.night, d = DN(nt), st = api.st; wall(g, b, api);
  for (const r of [0, 1]) { const y0 = TOP[r], n = `room_${'ab'[r]}${d}`; cast(g, n, X0, y0 + 7, { ax: 12, ay: 12, a: .5 }); img(g, n, X0, y0, { ax: 12, ay: 12 }); if (nt) lamp(g, r, X0, y0, 350, 250); line(g, nt, X0, y0, 350, 250); for (const c of st.rifts || [st.rift]) img(g, r ? 'rift_b' : 'rift_a', ...xy(r, c), { s: .94 }); if (walls) for (const c of [...st.walls[r]].sort((p, q) => p - q)) block(g, wallName(r, c, api.idx), ...xy(r, c)); }
}
/** غرفة الموعد: نصفها الأعلى من بيت ليان، والأسفل من بيت فادي، وبينهما شق متعرج */
export const Y7 = 165, xy7 = c => [X0 + (c % 7 + .5) * C, Y7 + ((c / 7 | 0) + .5) * C];
export function oneRoom(g, b, api) {
  const nt = api.night, d = DN(nt); wall(g, b, api); const M = Y7 + 225, zig = []; for (let i = 0; i <= 15; i++) zig.push([X0 - 14 + i * 378 / 15, M + (i % 2 ? 7 : -7) + Math.sin(i * 2.3) * 4]);
  g.fillStyle = 'rgba(10,5,2,.45)'; g.beginPath(); g.roundRect(X0 - 10, Y7 - 4, 370, 474, 14); g.fill();
  for (const r of [0, 1]) { const n = `room_${'ab'[r]}${d}`; g.save(); g.beginPath(); g.moveTo(X0 - 20, r ? Y7 + 470 : Y7 - 20); for (const [x, y] of zig) g.lineTo(x, y); g.lineTo(X0 + 370, r ? Y7 + 470 : Y7 - 20); g.closePath(); g.clip(); img(g, n, X0, r ? Y7 + 200 : Y7, { ax: 12, ay: 12 }); g.restore(); }
  if (nt) { lamp(g, 0, X0, Y7, 350, 225); lamp(g, 1, X0, M, 350, 225); }
  for (const [w, c] of [[12, 'rgba(90,240,220,.28)'], [6, 'rgba(255,214,120,.65)'], [2.4, '#fffbe6']]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); zig.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } line(g, nt, X0, Y7, 350, 450);
}
/** سهم التلميح */
export const arrow = (g, x, y, k, now) => { const e = Math.sin(now / 160) * 4; g.save(); g.translate(x, y); g.rotate([-Math.PI / 2, 0, Math.PI / 2, Math.PI][k]); g.translate(36 + e, 0); g.fillStyle = '#ffd84d'; g.strokeStyle = '#3d1d08'; g.lineWidth = 3; g.beginPath(); g.moveTo(15, 0); g.lineTo(-5, -13); g.lineTo(-5, 13); g.closePath(); g.stroke(); g.fill(); g.restore(); };
export const halo = (g, x, y, z, c, a) => { const q = g.createRadialGradient(x, y, 2, x, y, z); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - z, y - z, z * 2, z * 2); };
export const text = (g, t, x, y, px, c, line) => { g.font = `700 ${px}px Tajawal,"Geeza Pro",Tahoma,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (line) { g.lineJoin = 'round'; g.strokeStyle = line; g.lineWidth = px * .28; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
/** شخص واقف، القدمان عند (0، 17). f اتجاه الوجه، w طور المشي، ghost طيف الآخر */
export function person(g, r, f, w, ghost) {
  const s = Math.sin(w) * 4.5, up = Math.abs(Math.cos(w)) * (w ? 1.6 : 0); g.save(); g.scale(f * 1.12, 1.12); g.lineJoin = g.lineCap = 'round'; if (ghost) { g.globalAlpha *= ghost; g.shadowColor = r ? '#9ff0ff' : '#ffd98a'; g.shadowBlur = 14; }
  const P = (c, d, lw = 1.5) => { const p = new Path2D(d); g.fillStyle = c; g.fill(p); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(p); };
  if (!ghost) { g.fillStyle = 'rgba(20,10,4,.34)'; g.beginPath(); g.ellipse(2, 16, 13, 4.6, 0, 0, 7); g.fill(); }
  g.strokeStyle = r ? '#2a3a4c' : '#6b4327'; g.lineWidth = 5; g.beginPath(); g.moveTo(-3, 5); g.lineTo(-3 - s, 14); g.moveTo(3, 5); g.lineTo(3 + s, 14); g.stroke(); g.translate(0, -up);
  if (!r) { P('#f4ead4', 'M-6 -12 C-8 -2 -12 6 -12 11 Q0 15 12 11 C12 6 8 -2 6 -12Z'); P('#1f9a90', 'M-8 -13 Q0 -17 8 -13 L10 -1 Q4 3 -1 -2 L-9 4 Q-11 -5 -8 -13Z'); P('#f2c79f', 'M-6 -23 a6.6 7 0 1 0 13 0 a6.6 7 0 1 0 -13 0'); P('#5b3118', 'M-7 -20 C-11 -31 -2 -36 5 -32 C9 -30 9 -26 7 -25 C2 -28 -2 -27 -3 -21 Q-3 -16 -6 -15Z'); P('#5b3118', 'M-12 -31 a4.4 4.4 0 1 0 8.6 0 a4.4 4.4 0 1 0 -8.6 0'); }
  else { P('#34526f', 'M-8 -13 Q0 -17 8 -13 L10 9 Q0 13 -10 9Z'); P('#e9dcc0', 'M-1 -14 L5 -14 L3 -4Z', 1); P('#c8553d', 'M-7 -14 Q0 -10 8 -14 L8 -10 Q0 -6 -7 -10Z'); P('#eab98d', 'M-6 -23 a6.6 7 0 1 0 13 0 a6.6 7 0 1 0 -13 0'); P('#2b1c14', 'M-7 -22 C-9 -32 0 -34 6 -31 C10 -28 8 -25 7 -25 C3 -27 -2 -27 -3 -21Z'); P('#2b1c14', 'M-3 -20 Q0 -17 7 -20 Q8 -14 3 -13 Q-3 -13 -4 -18Z', 1); }
  g.fillStyle = INK; g.beginPath(); g.arc(4.2, -23, 1.15, 0, 7); g.fill(); g.restore();
}
/** أيقونات الذكريات في مربع 24 */
export const ICON = {
  glasses: g => { g.lineWidth = 2.6; for (const x of [-6, 6]) { g.beginPath(); g.arc(x, 1, 5, 0, 7); g.fillStyle = '#d5f1f5'; g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-1, 0); g.lineTo(1, 0); g.stroke(); },
  scarf: g => { g.fillStyle = '#157a72'; g.beginPath(); g.moveTo(-2, -3); g.lineTo(5, 10); g.lineTo(10, 8); g.lineTo(4, -5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#25ada2'; g.beginPath(); g.moveTo(-10, -4); g.bezierCurveTo(-8, -12, 8, -12, 10, -4); g.bezierCurveTo(8, 2, -8, 2, -10, -4); g.fill(); g.stroke(); g.fillStyle = '#157a72'; g.beginPath(); g.ellipse(0, -5, 5.6, 2.4, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#25ada2'; g.beginPath(); g.moveTo(-6, -1); g.lineTo(-9, 10); g.lineTo(-3, 11); g.lineTo(0, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); for (const x of [-8, -6, -4]) { g.moveTo(x, 10); g.lineTo(x - .5, 13); } g.stroke(); },
  letter: g => { g.fillStyle = '#fff6df'; g.beginPath(); g.rect(-10, -7, 20, 14); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-10, -7); g.lineTo(0, 2); g.lineTo(10, -7); g.stroke(); g.fillStyle = '#c8402c'; g.beginPath(); g.arc(0, 2, 3, 0, 7); g.fill(); },
  watch: g => { g.fillStyle = '#eab548'; g.beginPath(); g.arc(0, 2, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff8e6'; g.beginPath(); g.arc(0, 2, 6, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, 2); g.lineTo(4, 2); g.moveTo(0, 2); g.lineTo(3, 0); g.stroke(); g.beginPath(); g.arc(0, -9, 2.4, 0, 7); g.stroke(); },
  photo: (g, s) => { g.fillStyle = '#fff6df'; g.beginPath(); g.moveTo(-7 * s, -9); g.lineTo(4 * s, -9); g.lineTo(6 * s, -4); g.lineTo(3 * s, 0); g.lineTo(6 * s, 5); g.lineTo(4 * s, 9); g.lineTo(-7 * s, 9); g.closePath(); g.fill(); g.stroke(); g.fillStyle = s > 0 ? '#1f9a90' : '#34526f'; g.beginPath(); g.arc(-1.5 * s, -3, 2.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(-1.5 * s, 5, 4, 4.5, 0, 0, 7); g.fill(); },
  photoL: g => ICON.photo(g, 1), photoR: g => ICON.photo(g, -1),
  cup: g => { g.fillStyle = '#f7efe0'; g.beginPath(); g.arc(8, 1, 4.6, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-9, -6); g.lineTo(8, -6); g.quadraticCurveTo(8, 9, 2, 9); g.lineTo(-3, 9); g.quadraticCurveTo(-9, 9, -9, -6); g.fill(); g.stroke(); g.fillStyle = '#6b3b20'; g.beginPath(); g.ellipse(-.5, -6, 8.5, 2.6, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#3f79a8'; g.beginPath(); g.moveTo(-8, 1); g.lineTo(6.6, 1); g.stroke(); },
  comb: g => { g.fillStyle = '#d99a4a'; g.beginPath(); g.roundRect(-11, -8, 22, 8, 3); g.fill(); g.stroke(); g.lineWidth = 2; g.beginPath(); for (let x = -9; x <= 9; x += 3.6) { g.moveTo(x, 0); g.lineTo(x, 9); } g.stroke(); g.fillStyle = '#25ada2'; g.beginPath(); g.arc(0, -4, 1.8, 0, 7); g.fill(); },
  book: g => { g.fillStyle = '#8c3b2a'; g.beginPath(); g.rect(-8, -10, 16, 20); g.fill(); g.stroke(); g.fillStyle = '#f0c465'; g.fillRect(-4, -5, 8, 5); g.beginPath(); g.moveTo(-5, -10); g.lineTo(-5, 10); g.stroke(); },
  key: g => { for (const [c, w] of [[INK, 6], ['#f0bf4c', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(-6, 0, 4.4, 0, 7); g.moveTo(-1, 0); g.lineTo(10, 0); g.moveTo(9, 0); g.lineTo(9, 5); g.moveTo(5, 0); g.lineTo(5, 4); g.stroke(); } },
  ring: g => { for (const [c, w] of [[INK, 6.4], ['#f0bf4c', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 3, 6.4, 0, 7); g.stroke(); } g.fillStyle = '#bdf3ff'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -1); g.lineTo(-4, -6); g.lineTo(-2, -9); g.lineTo(2, -9); g.lineTo(4, -6); g.closePath(); g.fill(); g.stroke(); }
};
export const memory = (g, n, x, y, z = 1) => { g.save(); g.translate(x, y); g.scale(z, z); g.strokeStyle = INK; g.lineWidth = 1.6; g.lineJoin = g.lineCap = 'round'; ICON[n](g); g.restore(); };
