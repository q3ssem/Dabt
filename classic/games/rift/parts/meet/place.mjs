// الأماكن ذات الغرفة الواحدة 7×9 داخل البيت الخشبي نفسه. اللعب يبقى بنقاطه القديمة (اللوح 350×450 عند 40، 165)، وهنا يُمدّ ليملأ ما بين الأعمدة.
import { art } from './art.mjs'; import HOME from './art/home.mjs'; import MIX from './art/mix.mjs'; import { shell, shade, soft, pic as own, stand, hearth, fire, glow, NIGHT } from './house.mjs';
export { FRAME, STRIP } from './house.mjs';
/** ما بين الأعمدة: [x، y، العرض، الارتفاع]، وفيه الجدار ثم الأرض */
export const ROOM = [21.3, 107, 387, 586.5], X0 = 40, Y0 = 165, C = 50;
const F = [ROOM[0], ROOM[1] + ROOM[3] / 6, ROOM[2], ROOM[3] * 5 / 6], KX = F[2] / 350, KY = F[3] / 450, WALL = ROOM[3] / 6 / KY;
export const into = g => { g.translate(F[0] - X0 * KX, F[1] - Y0 * KY); g.scale(KX, KY); }, inv = (x, y) => [(x - F[0]) / KX + X0, (y - F[1]) / KY + Y0], out = (x, y) => [(x - X0) * KX + F[0], (y - Y0) * KY + F[1]];
const xy = c => [X0 + (c % 7 + .5) * C, Y0 + ((c / 7 | 0) + .5) * C];
/** يلفّ اللعب: اللمس والغبار والرسم بنقاط اللوح القديمة */
export function wrap(make, view = { into, inv, out }) {
  return api => { const mine = Object.create(api, { puff: { value: (x, y, ...a) => api.puff(...view.out(x, y), ...a) } }), V = make(mine), get = Object.getOwnPropertyDescriptors(V);
    return Object.defineProperties({}, { ...get, down: { value: (x, y) => V.down(...view.inv(x, y)) }, move: { value: (x, y) => V.move(...view.inv(x, y)) }, up: { value: (x, y) => V.up(...(x === undefined ? [] : view.inv(x, y))) }, draw: { value: (g, now, line = () => {}) => { const m = g.getTransform(); g.save(); view.into(g); V.draw(g, now, () => { g.save(); g.setTransform(m); line(); g.restore(); }); g.restore(); if (V.over) V.over(g, now); } } }); };
}
/** عرض بمقياس واحد حول نقطة: k، ومكانها القديم والجديد */
export const scaled = (k, x, y, u, v) => ({ into: g => { g.translate(u, v); g.scale(k, k); g.translate(-x, -y); }, inv: (a, b) => [(a - u) / k + x, (b - v) / k + y], out: (a, b) => [(a - x) * k + u, (b - y) * k + v] });
const tone = new Map();
const mix = (n, nt) => { const k = n + nt; if (tone.has(k)) return tone.get(k); const [x, y, w, h] = MIX[n], c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(art.mix, x, y, w, h, 0, 0, w, h); if (nt) { q.globalCompositeOperation = 'multiply'; q.fillStyle = NIGHT; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(art.mix, x, y, w, h, 0, 0, w, h); } tone.set(k, c); return c; };
const spot = ([n, cs]) => { const m = MIX[n], b = m || HOME[n].b, i = m ? 0 : 2, k = m ? 3.3 : 3, w = b[2] / k, h = b[3] / k, a = xy(cs[0]), z = xy(cs[cs.length - 1]), L = cs[0] % 7, side = 's' === n[1] ? L === 0 ? 1 : L === 6 ? -1 : 0 : 0; return { x: side > 0 ? X0 + 1 + w / 2 : side < 0 ? X0 + 349 - w / 2 : (a[0] + z[0]) / 2, y: z[1] + 22, w, h, flip: side < 0 || !side && 's' === n[1] && L > 3 }; };
/** المكان الثابت. name: صورة المكان، أو one للبيت الواحد (يمين ويسار)، أو two (فوق وتحت) */
export function placeScene(g, b, api, name, { grid = [0, 9], more, still, from = 0 } = {}) {
  const nt = api.night, st = api.st, [x, y, w, h] = ROOM, put = n => g.drawImage(art['place_' + n], x, y, w, h); shell(g, b, nt);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (name !== 'one' && name !== 'two') put(name);
  else { put('warm'); const L = seam(name); g.save(); g.beginPath(); L.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.lineTo(x + w + 9, y + h + 9); name === 'one' ? g.lineTo(x + w + 9, y - 9) : g.lineTo(x - 9, y + h + 9); g.closePath(); g.clip(); put('cool'); g.restore(); }
  g.restore(); shade(g, b, nt); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const q = g.createRadialGradient(x + w / 2, y + h * .55, 90, x + w / 2, y + h * .55, 380); q.addColorStop(0, 'rgba(255,214,140,.07)'); q.addColorStop(.6, 'rgba(30,10,0,.03)'); q.addColorStop(1, nt ? 'rgba(20,6,10,.42)' : 'rgba(30,10,0,.24)'); g.fillStyle = q; g.fillRect(x, y, w, h); into(g);
  if (grid) { g.strokeStyle = 'rgba(40,18,6,.2)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 7; i++) { g.moveTo(X0 + i * C, Y0 + grid[0] * C); g.lineTo(X0 + i * C, Y0 + grid[1] * C); } for (let i = grid[0] + 1; i < grid[1]; i++) { g.moveTo(X0, Y0 + i * C); g.lineTo(X0 + 350, Y0 + i * C); } g.stroke(); }
  more?.(g); for (const s of still || st.set || []) { const p = spot(s); soft(g, p.x, p.y - 1, p.w * .62, 8, .55); if (s[0][1] === 's') soft(g, p.x + (p.flip ? -1 : 1) * p.w * .3, p.y - p.h * .3, p.w * .6, p.h * .3, .26); }
  if (still) { const L = []; items({ set: still }, L, 0, api); L.sort((a, z) => a[0] - z[0]).forEach(q => q[1](g)); }
  g.restore(); if (name === 'one' || name === 'two') gold(g, seam(name).filter(q => q[1] >= from), name === 'two');
}
/** قطعة منبسطة على الأرض وسطها على النقطة */
export const flat = (g, n, x, y, s, nt) => { const I = mix(n, nt ? 1 : ''), w = I.width / 3.3 * s, h = I.height / 3.3 * s; soft(g, x, y + 3, w * .56, h * .56, .4); g.drawImage(I, x - w / 2, y - h / 2, w, h); };
/** جدار داخلي خشبي في خانة: سطحه من فوق، وواجهته إن لم يكن تحته جدار */
export const partition = (g, c, below, nt) => { const [x, y] = xy(c), a = x - 25, b = y - 25, h = below ? 50 : 22; g.fillStyle = nt ? '#6b4024' : '#8f5128'; g.fillRect(a, b, 50.5, h); g.strokeStyle = 'rgba(255,205,130,.16)'; g.lineWidth = 1; g.beginPath(); for (let i = 5; i < h; i += 9) { g.moveTo(a, b + i); g.lineTo(a + 50, b + i + (c * 7 + i) % 3 - 1); } g.stroke(); if (below) return; g.fillStyle = nt ? '#4a2a18' : '#6b3a1e'; g.fillRect(a, b + 22, 50.5, 28); g.strokeStyle = 'rgba(30,10,2,.5)'; g.lineWidth = 1.4; g.beginPath(); for (const i of [12.5, 25, 37.5]) { g.moveTo(a + i, b + 24); g.lineTo(a + i, b + 46); } g.stroke(); for (const [v, z, k] of [[20, 4, '#d69a4a'], [45, 2, '#b07434'], [47, 3, 'rgba(20,8,2,.5)']]) { g.fillStyle = k; g.fillRect(a, b + v, 50.5, z); } };
/** خط الوصل المتعرج بين نصفي البيت، بنقاط الشاشة */
const seam = n => { const [x, y, w, h] = ROOM, o = []; if (n === 'one') for (let i = 0; i <= 19; i++) o.push([x + w / 2 + (i % 2 ? 6 : -6) + Math.sin(i * 2.3) * 5, y + h / 6 + i * h * 5 / 6 / 19]); else for (let i = 0; i <= 15; i++) o.push([x - 2 + i * (w + 4) / 15, y + h / 6 + h * 5 / 12 + (i % 2 ? 7 : -7) + Math.sin(i * 2.3) * 4]); if (n === 'one') o.unshift([o[0][0], y - 2]); return o; };
const gold = (g, L, live) => { const M = L.slice(live ? 0 : 1); for (const [w, c] of live ? [[12, 'rgba(90,240,220,.28)'], [6, 'rgba(255,214,120,.65)'], [2.4, '#fffbe6']] : [[7, 'rgba(60,30,8,.45)'], [4, '#b9812b'], [1.6, '#ffe3a0']]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); M.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } };
/** الأثاث الواقف مرتبًا بالعمق مع الناس */
export function items(st, L, now, api) { for (const s of st.set || []) { const p = spot(s), n = s[0], c = s[1][s[1].length - 1]; L.push([xy(c)[1] - .2, g => { if (!MIX[n]) return stand(g, n, p, now, api); g.save(); g.translate(p.x, p.y); if (p.flip) g.scale(-1, 1); g.drawImage(mix(n, api.night ? 1 : ''), -p.w / 2, -p.h, p.w, p.h); g.restore(); }]); } }
const LAMP = { street: [3.6, -.36], stone: [6, -.42] };
/** نور المكان الوحيد، هادئ */
export function light(g, st, name, now, api) { const calm = api.calm.matches; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = api.night ? 1 : .7; for (const s of st.set || []) { const p = spot(s); if (s[0] === 'aw2' || s[0] === 'bw2') hearth(g, s[0], p, now, calm); if (s[0] === 'et1') fire(g, p.x, p.y - p.h * .23, p, now, calm, calm ? 0 : Math.sin(now / 530) * .04); }
  const q = LAMP[name]; if (q) { const x = X0 + q[0] * C, y = Y0 + q[1] * WALL * (name === 'street' ? 1.95 : 1), e = calm ? 1 : 1 + Math.sin(now / 700) * .03; glow(g, x, y, 46 * e, .9, '255,190,90'); g.save(); g.translate(x, Y0 + 14); g.scale(1, .5); glow(g, 0, 0, 100 * e, .6, '255,180,90'); g.restore(); } g.restore(); }
/** أشياء الأرض: تنزاح إذا دُعست */
export function litter(api) { let stir = new Map(); return { reset() { stir = new Map(); }, step(c, d) { if (stir.has(c) || !(api.st.floor || []).some(q => q[1] === c)) return; stir.set(c, { t: 0, d: c % 7 === 6 ? -1 : c % 7 === 0 ? 1 : d === 3 ? -1 : 1 }); api.snd.cut('dull', { len: .1, vol: .28, rate: 1.7 }); }, walk(a, b, d) { b.forEach((c, r) => { if (c !== a[r]) this.step(c, d); }); }, tick(dt) { let on = false; for (const q of stir.values()) if (q.t < 1) { q.t = Math.min(1, q.t + dt * 5); on = true; } return on; },
  draw(g) { for (const [i, [n, c]] of (api.st.floor || []).entries()) { const [x, y] = xy(c), m = MIX[n], I = m ? mix(n, api.night ? 1 : '') : own(n, api.night), k = m ? 3.3 : 3, w = I.width / k, h = I.height / k, q = stir.get(c), e = q ? 1 - (1 - q.t) ** 3 : 0; g.save(); g.translate(x + (q ? q.d * e * 12 : 0), y + 6 - Math.sin(e * Math.PI) * 5); g.rotate((q ? q.d * e * .3 : 0) + (i % 3 - 1) * .05); g.fillStyle = 'rgba(24,10,2,.26)'; g.beginPath(); g.ellipse(1, h / 2 - 3, w * .46, 5, 0, 0, 7); g.fill(); g.drawImage(I, -w / 2, -h / 2, w, h); g.restore(); } } }; }
