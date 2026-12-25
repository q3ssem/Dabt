// البيت الخشبي: غرفتان في رسمة واحدة مع اللافتة والمنضدة، وأثاث واقف على جدرانه، وأشياء على الأرض تخفي الذكريات.
import { art } from './art.mjs'; import { rug } from './furn.mjs'; import MAP from './art/home.mjs'; import { at as img } from './art.mjs';
/** أرضيتا الغرفتين داخل house.webp بالنقاط: [x، y، العرض، الارتفاع] */
export const FLOOR = [[21.3, 156, 387, 240], [22.7, 444.7, 384.7, 248.3]], FRAME = { top: 24, bottom: 809.4 }, STRIP = [372, 60, 706];
export const cw = r => FLOOR[r][2] / 7, ch = r => FLOOR[r][3] / 5, hxy = (r, c) => [FLOOR[r][0] + (c % 7 + .5) * cw(r), FLOOR[r][1] + ((c / 7 | 0) + .5) * ch(r)];
/** نقطة من غرفة r في مكانها نفسه من الغرفة الأخرى */
export const across = (r, x, y) => { const a = FLOOR[r], b = FLOOR[1 - r]; return [b[0] + (x - a[0]) / a[2] * b[2], b[1] + (y - a[1]) / a[3] * b[3]]; };
/** هل الفصل المفتوح في البيت؟ يضبطها app، وتقرؤها xy في parts */
export const mode = { on: false };
/** لوحة صغيرة على العارضة بين الغرفتين */
export const BEAM = 406;
const tone = new Map();
/** نسخة الليل من القطعة: تعتيم دافئ بحدودها، يُحسب مرة */
export const pic = (n, nt) => { const k = n + (nt ? '_n' : ''); if (tone.has(k)) return tone.get(k); const [x, y, w, h] = MAP[n].b, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(art.home, x, y, w, h, 0, 0, w, h); if (nt) { q.globalCompositeOperation = 'multiply'; q.fillStyle = NIGHT; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(art.home, x, y, w, h, 0, 0, w, h); } tone.set(k, c); return c; };
export const NIGHT = 'rgb(206,184,190)';
/** مكان القطعة: [وسطها، موضع أرجلها، العرض، الارتفاع، معكوسة] */
const spot = (r, [n, cs]) => { const [, , W, H] = MAP['ab'[r] + n].b, w = W / 3, h = H / 3, F = FLOOR[r], a = hxy(r, cs[0]), b = hxy(r, cs[cs.length - 1]), side = 's' === n[0] ? cs[0] % 7 ? 1 : -1 : 0; return { x: side < 0 ? F[0] + w / 2 : side ? F[0] + F[2] - w / 2 : (a[0] + b[0]) / 2, y: b[1] + ch(r) / 2 - 3, w, h, flip: side > 0 }; };
/** نقطة داخل القطعة (نسبة) على اللوح */
const on = (q, u, v) => [q.x + (q.flip ? .5 - u : u - .5) * q.w, q.y - q.h + v * q.h];
export const soft = (g, x, y, a, b, k) => { g.save(); g.translate(x, y); g.scale(1, b / a); const q = g.createRadialGradient(0, 0, a * .35, 0, 0, a); q.addColorStop(0, `rgba(24,10,2,${k})`); q.addColorStop(1, 'rgba(24,10,2,0)'); g.fillStyle = q; g.fillRect(-a, -a, a * 2, a * 2); g.restore(); };
/** البيت المرسوم كله، وما حوله على الشاشات الأطول أو الأعرض */
export function shell(g, b, nt) {
  g.fillStyle = nt ? '#1d0f08' : '#2b150b'; g.fillRect(b.x, b.y, b.w, b.h); const I = art.house;
  if (b.x < 0) for (const [sx, dx, dw] of [[0, b.x, -b.x + 1], [1280, 429, b.x + b.w - 429]]) g.drawImage(I, sx, 0, 10, I.height, dx, 0, dw, 826);
  if (b.y < 1) { g.save(); g.translate(0, 0); g.scale(1, -1); g.drawImage(I, 0, I.height - 30, 1290, 24, b.x, -1, b.w, -b.y + 1); g.restore(); const q = g.createLinearGradient(0, b.y, 0, 0); q.addColorStop(0, 'rgba(20,8,2,.72)'); q.addColorStop(1, 'rgba(20,8,2,.3)'); g.fillStyle = q; g.fillRect(b.x, b.y, b.w, -b.y + 1); } if (b.y + b.h > 825) g.drawImage(I, 0, I.height - 30, 1290, 24, b.x, 822, b.w, b.y + b.h - 822); g.drawImage(I, 0, 0, 430, 826);
}
export const shade = (g, b, nt) => { if (nt) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = NIGHT; g.fillRect(b.x, b.y, b.w, b.h); g.restore(); } };
/** ما لا يتحرك: البيت والفرشة وظلال الأثاث وخطوط المربعات والشق */
export function houseScene(g, b, api) {
  const nt = api.night, st = api.st; shell(g, b, nt); shade(g, b, nt);
  for (const r of [0, 1]) { const [x, y, w, h] = FLOOR[r], A = cw(r), B = ch(r);
    // زوايا أغمق ووسط مضيء، فتبدو الغرفة عميقة
    g.save(); g.beginPath(); g.rect(x, y - 48, w, h + 48); g.clip(); const q = g.createRadialGradient(x + w / 2, y + h * .5, 60, x + w / 2, y + h * .5, 260); q.addColorStop(0, 'rgba(255,214,140,.10)'); q.addColorStop(.6, 'rgba(30,10,0,.04)'); q.addColorStop(1, nt ? 'rgba(20,6,10,.42)' : 'rgba(30,10,0,.26)'); g.fillStyle = q; g.fillRect(x, y - 48, w, h + 48);
    g.strokeStyle = r ? 'rgba(20,24,40,.2)' : 'rgba(50,22,4,.24)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 7; i++) { g.moveTo(x + i * A, y); g.lineTo(x + i * A, y + h); } for (let i = 1; i < 5; i++) { g.moveTo(x, y + i * B); g.lineTo(x + w, y + i * B); } g.stroke();
    rug(g, r, x + w / 2, y + h * .62, 1.22, r ? .74 : .78); for (const s of st.set[r]) { const p = spot(r, s); soft(g, p.x, p.y - 1, p.w * .62, 9, .62); if (s[0][0] === 's') soft(g, p.x + (p.flip ? -1 : 1) * p.w * .3, p.y - p.h * .3, p.w * .6, p.h * .32, .3); } g.restore();
    for (const c of st.rifts || (st.rift === undefined ? [] : [st.rift])) img(g, r ? 'rift_b' : 'rift_a', ...hxy(r, c), { s: .96 }); }
}
/** قطعة باسمها، وأرجلها عند (x، y) */
export const piece = (g, n, nt, x, y, s = 1, flip) => { const I = pic(n, nt), w = I.width / 3 * s, h = I.height / 3 * s; g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(I, -w / 2, -h, w, h); g.restore(); };
/** باب واقف في خانة، k مقدار انفتاحه. A لون الزوج */
export const door = (g, A, nt, x, y, k) => { soft(g, x, y - 2, 25, 7, .5); g.save(); const q = g.createRadialGradient(x, y - 36, 8, x, y - 36, 50); q.addColorStop(0, A ? 'rgba(130,215,255,.75)' : 'rgba(255,196,84,.8)'); q.addColorStop(1, A ? 'rgba(130,215,255,0)' : 'rgba(255,196,84,0)'); g.fillStyle = q; g.fillRect(x - 50, y - 86, 100, 100); g.restore(); if (k < .98) piece(g, A ? 'x3' : 'x1', nt, x, y); if (k > .02) { g.save(); g.globalAlpha *= k; piece(g, A ? 'x4' : 'x2', nt, x, y); g.restore(); } };
/** زر أرضي */
export const button = (g, A, nt, x, y, on) => piece(g, `x${(A ? 7 : 5) + on}`, nt, x, y + 15);
/** قطعة واقفة من بيت ليان أو فادي، ببندولها وعقارب ساعتها */
export function stand(g, n, p, now, api) {
  const I = pic(n, api.night); g.save(); g.translate(p.x, p.y); if (p.flip) g.scale(-1, 1); g.drawImage(I, -p.w / 2, -p.h, p.w, p.h); g.restore();
  for (const q of MAP[n].p) { if (q[0] === 'p') { const [x, y] = on(p, q[1], q[2]), [, y2] = on(p, q[3], q[4]), l = y2 - y, a = api.calm.matches ? 0 : Math.sin(now / 1000 * Math.PI * .7) * .1, u = x + Math.sin(a) * l, v = y + Math.cos(a) * l, R = q[5] * p.w; g.strokeStyle = '#c98d35'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); const z = g.createRadialGradient(u - R * .3, v - R * .3, 0, u, v, R); z.addColorStop(0, '#ffe59a'); z.addColorStop(.7, '#d2922f'); z.addColorStop(1, '#7a4a14'); g.fillStyle = z; g.beginPath(); g.arc(u, v, R, 0, 7); g.fill(); }
    if (q[0] === 'c') { const [x, y] = on(p, q[1], q[2]), R = q[3] * p.w, D = new Date(); g.strokeStyle = '#3a1c0a'; g.lineCap = 'round'; for (const [a, z, w] of [[(D.getHours() % 12 + D.getMinutes() / 60) / 12, .55, 1.7], [D.getMinutes() / 60, .85, 1.1]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a * Math.PI * 2) * R * z, y - Math.cos(a * Math.PI * 2) * R * z); g.stroke(); } } }
}
export const glow = (g, x, y, R, f, c = '255,176,74') => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${.5 * f})`); q.addColorStop(.35, `rgba(${c},${.2 * f})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); };
/** نار المدفأة وشموعها على قطعة في p، بالجمع الضوئي */
export function hearth(g, n, p, now, calm) { const t = now / 1000, slow = calm ? 0 : Math.sin(t * 1.9) * .04 + Math.sin(t * 3.1) * .03; for (const q of MAP[n].p) { const [x, y] = on(p, q[1], q[2]); if (q[0] === 'f') glow(g, x, y, 19, .8); if (q[0] === 'o') fire(g, x, y, p, now, calm, slow); } }
export function fire(g, x, y, p, now, calm, slow = 0) { const t = now / 1000; glow(g, x, y - 5, 40 * (1 + slow), .95, '255,132,40'); g.save(); g.translate(p.x, p.y + 14); g.scale(1, .42); glow(g, 0, 0, 96 * (1 + slow), .95, '255,140,50'); g.restore(); for (let j = 0; j < 3; j++) { const h = 8 + (calm ? 0 : Math.sin(t * (2.6 + j * .5) + j * 2.1) * 1.8); g.fillStyle = `rgba(255,${150 + j * 24},50,.26)`; g.beginPath(); g.ellipse(x - 5 + j * 5, y - h * .55, 2.6, h, 0, 0, 7); g.fill(); } }
/** لعب الغرفتين فوق البيت. stir: ما انزاح من أشياء الأرض */
export function home(api) {
  let stir = new Map(), warm = 0, hint = 0; const calm = api.calm.matches;
  return {
    reset() { stir = new Map(); hint = 0; }, warm(k, dt) { const t = [0, 1, 2, 3].filter(i => k >> i & 1).length / 4; if (Math.abs(t - warm) < .005) { warm = t; return; } warm += (t - warm) * Math.min(1, dt * 1.6); },
    /** دعسة على خانة: الشيء الذي عليها ينزاح ويبقى منزاحًا */
    step(r, c, d) { const k = r * 35 + c; if (stir.has(k) || !api.st.floor[r].some(q => q[1] === c)) return; stir.set(k, { t: 0, d: c % 7 === 6 ? -1 : c % 7 === 0 ? 1 : d === 3 ? -1 : d === 1 ? 1 : c % 2 ? 1 : -1 }); const [x, y] = hxy(r, c); api.puff(x, y + 8, 4, r ? '205,215,225' : '225,200,160'); api.snd.cut('dull', { len: .1, vol: .28, rate: 1.7 }); },
    moved: (r, c) => stir.has(r * 35 + c), shimmer() { hint = 1; },
    tick(dt) { let on = false; for (const q of stir.values()) if (q.t < 1) { q.t = Math.min(1, q.t + dt * 5); on = true; } if (hint > 0) { hint = Math.max(0, hint - dt * .8); on = true; } return on; },
    /** أشياء الأرض. open: خانة ذكرى جاهزة لمن يجدها، تلمع لمعة خفيفة كل حين */
    floor(g, r, now, open) { for (const [i, [n, c]] of api.st.floor[r].entries()) { const [x, y] = hxy(r, c), I = pic('ab'[r] + n, api.night), w = I.width / 3, h = I.height / 3, q = stir.get(r * 35 + c), e = q ? 1 - (1 - q.t) ** 3 : 0, u = x + (q ? q.d * e * 13 : 0), v = y + 5 - Math.sin(e * Math.PI) * 5; g.save(); g.translate(u, v); g.rotate((q ? q.d * e * .3 : 0) + (i % 3 - 1) * .05); g.fillStyle = 'rgba(24,10,2,.26)'; g.beginPath(); g.ellipse(1, h / 2 - 3, w * .46, 5, 0, 0, 7); g.fill(); g.drawImage(I, -w / 2, -h / 2, w, h); g.restore();
        const s = c === open && !q ? Math.max(0, Math.sin(now / 1000 * 2.1)) ** 10 : 0, k = Math.max(s * .95, hint * (.5 + .5 * Math.sin(now / 90 + i))); if (k > .03 && !q) { g.save(); g.translate(u + w * .24, v - h * .3); g.rotate(now / 900); g.fillStyle = `rgba(255,248,214,${k})`; g.beginPath(); for (let j = 0; j < 8; j++) { const R = j % 2 ? 1.6 : 8.5 * (.6 + k * .4); g[j ? 'lineTo' : 'moveTo'](Math.cos(j * Math.PI / 4) * R, Math.sin(j * Math.PI / 4) * R); } g.fill(); g.restore(); } } },
    /** الأثاث الواقف مرتبًا بالعمق مع الناس */
    still(g, now, only) { for (const r of [0, 1]) { const L = []; this.items(r, L, now, only); L.sort((a, b) => a[0] - b[0]).forEach(q => q[1](g)); } },
    items(r, L, now, only) { for (const s of api.st.set[r]) { if (only && !only(r, s[1])) continue; const p = spot(r, s), c = s[1][s[1].length - 1]; L.push([hxy(r, c)[1] - .2, g => stand(g, 'ab'[r] + s[0], p, now, api)]); } },
    /** النور من المدفأة وشموعها فقط: نار هادئة، وشموع ثابتة. يزيد مع كل ذكرى */
    light(g, now) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, (api.night ? 1 : .62) * (.72 + warm * .5));
      for (const r of [0, 1]) for (const s of api.st.set[r]) if (s[0] === 'w2') hearth(g, 'ab'[r] + 'w2', spot(r, s), now, calm);
      g.restore();
    }
  };
}
