// Drawing shared by the chapters: the two rooms, the two people with their walking frames, the keepsakes, and the life of the room.
import * as R from './rules.js'; import { art, at as img, cast, backdrop } from '../../engines/lab/2/art.js';
export const C = 50, X0 = 40, TOP = [130, 412], INK = '#3a2210', DN = nt => nt ? '_night' : '_day', xy = (r, c) => [X0 + (c % R.W + .5) * C, TOP[r] + ((c / R.W | 0) + .5) * C];
/** which room and square lie under the finger, or nothing */
export const cellAt = (x, y) => { for (const r of [0, 1]) { const a = Math.floor((x - X0) / C), b = Math.floor((y - TOP[r]) / C); if (a >= 0 && b >= 0 && a < R.W && b < R.H) return [r, b * R.W + a]; } return null; };
export const wallName = (r, c, k) => `wall_${'ab'[r]}${r ? 1 + (c * 5 + (c / R.W | 0) * 2 + k) % 4 : [1, 3, 4][(c * 5 + (c / R.W | 0) + k) % 3]}`;
export const block = (g, n, x, y) => { cast(g, n, x + 3, y + 5, { ax: 25, ay: 33, a: .5 }); img(g, n, x, y, { ax: 25, ay: 33 }); };
const line = (g, nt, x0, y0, w, h) => { g.strokeStyle = nt ? 'rgba(255,255,255,.12)' : 'rgba(60,35,10,.17)'; g.lineWidth = 1; g.beginPath(); for (let x = C; x < w; x += C) { g.moveTo(x0 + x, y0); g.lineTo(x0 + x, y0 + h); } for (let y = C; y < h; y += C) { g.moveTo(x0, y0 + y); g.lineTo(x0 + w, y0 + y); } g.stroke(); };
/** the place of the chapter: the two homes, the laboratory or the garden */
export const wall = (g, b, api) => backdrop(g, ({ light: 'bg_lab', dark: 'bg_lab', photo: 'bg_lab', thread: 'bg_garden' }[api.st.kind] || 'bg') + DN(api.night), b);
/** the light of the night: a lamp in her home and a moon in his */
const lamp = (g, r, x, y, w, h) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalCompositeOperation = 'soft-light'; const q = g.createRadialGradient(x + (r ? 290 : 80), y + 40, 10, x + (r ? 250 : 110), y + 90, 330); q.addColorStop(0, r ? 'rgba(205,235,255,1)' : 'rgba(255,205,110,1)'); q.addColorStop(.55, r ? 'rgba(150,200,255,.55)' : 'rgba(255,150,50,.6)'); q.addColorStop(1, 'rgba(10,10,30,.25)'); g.fillStyle = q; g.fillRect(x, y, w, h); g.restore(); };
/** the two rooms. walls draws the walls once for those who do not walk between them */
export function rooms(g, b, api, walls) {
  const nt = api.night, d = DN(nt), st = api.st; wall(g, b, api);
  for (const r of [0, 1]) { const y0 = TOP[r], n = `room_${'ab'[r]}${d}`; cast(g, n, X0, y0 + 7, { ax: 12, ay: 12, a: .5 }); img(g, n, X0, y0, { ax: 12, ay: 12 }); if (nt) lamp(g, r, X0, y0, 350, 250); line(g, nt, X0, y0, 350, 250); for (const c of st.rifts || (st.rift === undefined ? [] : [st.rift])) img(g, r ? 'rift_b' : 'rift_a', ...xy(r, c), { s: .94 }); if (walls) for (const c of [...st.walls[r]].sort((p, q) => p - q)) block(g, wallName(r, c, api.idx), ...xy(r, c)); }
}
/** the room of the meeting: its upper half from her home, the lower from his, with a jagged crack between */
export const Y7 = 165, xy7 = c => [X0 + (c % 7 + .5) * C, Y7 + ((c / 7 | 0) + .5) * C];
export function oneRoom(g, b, api) {
  const nt = api.night, d = DN(nt); wall(g, b, api); const M = Y7 + 225, zig = []; for (let i = 0; i <= 15; i++) zig.push([X0 - 14 + i * 378 / 15, M + (i % 2 ? 7 : -7) + Math.sin(i * 2.3) * 4]);
  g.fillStyle = 'rgba(10,5,2,.45)'; g.beginPath(); g.roundRect(X0 - 10, Y7 - 4, 370, 474, 14); g.fill();
  for (const r of [0, 1]) { const n = `room_${'ab'[r]}${d}`; g.save(); g.beginPath(); g.moveTo(X0 - 20, r ? Y7 + 470 : Y7 - 20); for (const [x, y] of zig) g.lineTo(x, y); g.lineTo(X0 + 370, r ? Y7 + 470 : Y7 - 20); g.closePath(); g.clip(); img(g, n, X0, r ? Y7 + 200 : Y7, { ax: 12, ay: 12 }); g.restore(); }
  if (nt) { lamp(g, 0, X0, Y7, 350, 225); lamp(g, 1, X0, M, 350, 225); }
  for (const [w, c] of [[12, 'rgba(90,240,220,.28)'], [6, 'rgba(255,214,120,.65)'], [2.4, '#fffbe6']]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); zig.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } line(g, nt, X0, Y7, 350, 450);
}
/** the arrow of the hint */
export const arrow = (g, x, y, k, now) => { const e = Math.sin(now / 160) * 4; g.save(); g.translate(x, y); g.rotate([-Math.PI / 2, 0, Math.PI / 2, Math.PI][k]); g.translate(36 + e, 0); g.fillStyle = '#ffd84d'; g.strokeStyle = '#3d1d08'; g.lineWidth = 3; g.beginPath(); g.moveTo(15, 0); g.lineTo(-5, -13); g.lineTo(-5, 13); g.closePath(); g.stroke(); g.fill(); g.restore(); };
export const halo = (g, x, y, z, c, a) => { const q = g.createRadialGradient(x, y, 2, x, y, z); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - z, y - z, z * 2, z * 2); };
export const text = (g, t, x, y, px, c, line) => { g.font = `700 ${px}px T,"Geeza Pro",Tahoma,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (line) { g.lineJoin = 'round'; g.strokeStyle = line; g.lineWidth = px * .28; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
/** a person, feet at (0, 17). f: the way of the face, with parts while turning; w: the phase of the walk (a round each 2π, zero when standing); ghost: the shade of the other; pose: push or reach; sun: the lean of the shadow */
export function person(g, r, f, w, ghost, pose, sun = 0) {
  const who = r ? 'fadi_' : 'layan_', TAU = Math.PI * 2, i = art[who + (pose || (w ? 'walk' + (1 + Math.floor((w % TAU + TAU) % TAU / TAU * 6) % 6) : 'stand'))], k = Math.abs(f) < .16 ? .16 * (f < 0 ? -1 : 1) : f; if (!ghost) { g.fillStyle = 'rgba(20,10,4,.36)'; g.beginPath(); g.ellipse(1 + sun * 7, 16, 14 + Math.abs(sun) * 5, 4.8, 0, 0, 7); g.fill(); }
  g.save(); g.translate(0, 17); g.scale(k, 1); if (ghost) { g.globalAlpha *= ghost; g.shadowColor = r ? '#9ff0ff' : '#ffd98a'; g.shadowBlur = 14; } else { g.shadowColor = 'rgba(255,246,214,.85)'; g.shadowBlur = 7; } g.drawImage(i, -30, -70.3, 60, 76); g.restore();
}
/** the life of the room: the shade of branches sways by day, a lamp trembles by night, and dust floats in the light. box: [[x, y, w, h, the world]] */
export function ambient(g, api, now, boxes) {
  if (api.calm.matches) return; const t = now / 1000; for (const [x, y, w, h, r] of boxes) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (api.night) { const k = .13 + .035 * Math.sin(t * 7.3 + r) + .025 * Math.sin(t * 17.1 + r * 2), lx = x + (r ? w * .82 : w * .2), ly = y + 26, q = g.createRadialGradient(lx, ly, 4, lx, ly, r ? 210 : 175); q.addColorStop(0, r ? `rgba(170,215,255,${k * .8})` : `rgba(255,180,80,${k * 1.5})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'source-over'; }
    else { const s = Math.sin(t * .7 + r) * 5, X = x + (r ? w * .06 : w * .94), d = r ? 1 : -1; g.fillStyle = 'rgba(60,35,10,.1)'; for (let i = 0; i < 9; i++) { const u = i * 17, v = 12 + i * 11 + Math.sin(t * 1.1 + i * .8) * 2.4; g.save(); g.translate(X + d * u + s * (1 + i * .16), y + v); g.rotate(d * .55 + Math.sin(t * .9 + i) * .13); for (const e of [-1, 1]) { g.beginPath(); g.ellipse(0, e * 8, 15, 5.4, e * .6, 0, 7); g.fill(); } g.restore(); } }
    const c = api.night ? (r ? '205,230,255' : '255,214,140') : '255,250,225'; for (let i = 0; i < 11; i++) { const a = i * 2.399 + r, u = x + ((i * 61.8 + t * (3.5 + i % 4)) % (w + 20)) - 10, v = y + h * (.5 + .46 * Math.sin(a * 3 + t * .16)) + Math.sin(t * .8 + a) * 7, k = .35 + .35 * Math.sin(t * 1.3 + a * 4); if (k < .06) continue; g.fillStyle = `rgba(${c},${k})`; g.beginPath(); g.arc(u, v, 1 + i % 3 * .45, 0, 7); g.fill(); } g.restore(); }
}
/** a keepsake as painted. z: its old size in a square of 24 */
const PIC = { photoL: 'photo_left', photoR: 'photo_right' };
export const memory = (g, n, x, y, z = 1) => img(g, 'mem_' + (PIC[n] || n), x, y, { s: z * .64 });
