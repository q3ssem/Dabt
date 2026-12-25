// موعد عند الشق: رسم مشترك بين الفصول. الغرفتان، والشخصيتان بلقطات المشي، والذكريات، وحياة الغرفة.
import * as R from './rules.mjs'; import { art, at as img, cast } from './art.mjs'; import { mode, hxy, FLOOR, cw, ch } from './house.mjs';
export const C = 50, X0 = 40, TOP = [130, 412], INK = '#3a2210', xy = (r, c) => mode.on ? hxy(r, c) : [X0 + (c % R.W + .5) * C, TOP[r] + ((c / R.W | 0) + .5) * C];
/** أي غرفة وخانة تحت الإصبع، أو فراغ */
/** مقاس الخانة في الغرفة r */
export const cell = r => mode.on ? [cw(r), ch(r)] : [C, C];
export const cellAt = (x, y) => { for (const r of [0, 1]) { const [w, h] = cell(r), a = Math.floor((x - (mode.on ? FLOOR[r][0] : X0)) / w), b = Math.floor((y - (mode.on ? FLOOR[r][1] : TOP[r])) / h); if (a >= 0 && b >= 0 && a < R.W && b < R.H) return [r, b * R.W + a]; } return null; };
export const wallName = (r, c, k) => `wall_${'ab'[r]}${r ? 1 + (c * 5 + (c / R.W | 0) * 2 + k) % 4 : [1, 3, 4][(c * 5 + (c / R.W | 0) + k) % 3]}`;
export const block = (g, n, x, y) => { cast(g, n, x + 3, y + 5, { ax: 25, ay: 33, a: .5 }); img(g, n, x, y, { ax: 25, ay: 33 }); };
/** بلاطات الموعد 7×9 */
export const Y7 = 165, xy7 = c => [X0 + (c % 7 + .5) * C, Y7 + ((c / 7 | 0) + .5) * C];
/** سهم التلميح */
export const arrow = (g, x, y, k, now) => { const e = Math.sin(now / 160) * 4; g.save(); g.translate(x, y); g.rotate([-Math.PI / 2, 0, Math.PI / 2, Math.PI][k]); g.translate(36 + e, 0); g.fillStyle = '#ffd84d'; g.strokeStyle = '#3d1d08'; g.lineWidth = 3; g.beginPath(); g.moveTo(15, 0); g.lineTo(-5, -13); g.lineTo(-5, 13); g.closePath(); g.stroke(); g.fill(); g.restore(); };
export const halo = (g, x, y, z, c, a) => { const q = g.createRadialGradient(x, y, 2, x, y, z); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - z, y - z, z * 2, z * 2); };
export const text = (g, t, x, y, px, c, line) => { g.font = `700 ${px}px T,Tajawal,"Geeza Pro",Tahoma,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (line) { g.lineJoin = 'round'; g.strokeStyle = line; g.lineWidth = px * .28; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
/** شخص، القدمان عند (0، 17). f اتجاه الوجه ويقبل الكسور أثناء الالتفات، w طور المشي (دورة كل 2π، وصفر للوقوف)، ghost طيف الآخر، pose: push أو reach، sun ميل الظل */
const SUIT = ['L5_', 'F2_'];
/** ملابس الاثنين على اللوح */
export const dress = (l, f) => { SUIT[0] = l + '_'; SUIT[1] = f + '_'; };
export function person(g, r, f, w, ghost, pose, sun = 0) {
  const who = SUIT[r ? 1 : 0], TAU = Math.PI * 2, i = art[who + (pose || (w ? 'walk' + (1 + Math.floor((w % TAU + TAU) % TAU / TAU * 6) % 6) : 'stand'))], k = Math.abs(f) < .16 ? .16 * (f < 0 ? -1 : 1) : f; if (!ghost) { g.fillStyle = 'rgba(20,10,4,.36)'; g.beginPath(); g.ellipse(1 + sun * 7, 16, 14 + Math.abs(sun) * 5, 4.8, 0, 0, 7); g.fill(); }
  g.save(); g.translate(0, 17); g.scale(k, 1); if (ghost) { g.globalAlpha *= ghost; g.shadowColor = r ? '#9ff0ff' : '#ffd98a'; g.shadowBlur = 14; } else { g.shadowColor = 'rgba(255,246,214,.85)'; g.shadowBlur = 7; } g.drawImage(i, -27, -80, 63, 82.8); g.restore();
}
/** ذكرى من الرسم المعتمد. z مقاسها القديم في مربع 24 */
const PIC = { photoL: 'photo_left', photoR: 'photo_right' };
export const memory = (g, n, x, y, z = 1) => img(g, 'mem_' + (PIC[n] || n), x, y, { s: z * .64 });
