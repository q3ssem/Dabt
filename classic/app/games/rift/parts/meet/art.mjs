// رسوم اللغز: تحميل ووضع وظل. نسخة مستقلة داخل مجلد كل لغز.
import { load as furn } from './furn.mjs'; import MAP from './art/pieces.mjs'; import THINGS from './art/things.mjs'; import FIGS from './art/figs.mjs'; import FIGS_Y from './art/figs_y.mjs';
const wait = {}, made = new Map();
/** الصور المحمّلة بأسمائها، ومقاسها ثلاثة أضعاف النقاط */
export const art = {};
const get = n => wait[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(art[n] = i); i.onerror = () => { delete wait[n]; no(Error(n)); }; i.src = new URL(`art/${n}.webp`, import.meta.url); });
/** القطع الصغيرة في صورة واحدة، تُقص مرة عند التحميل */
const cut = (file, map) => wait['cut_' + file] ||= get(file).then(i => { for (const [n, [x, y, w, h]] of Object.entries(map)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); art[n] = c; } delete art[file]; }).catch(e => { delete wait['cut_' + file]; throw e; }), pieces = () => Promise.all([cut('pieces', MAP), cut('things', THINGS), cut('figs', FIGS), furn()]);
/** صور كاملة بأسمائها */
export const grab = (...n) => Promise.all(n.map(get));
/** ما يحتاجه البيت وحده: الأغراض والشخصيتان */
export const few = () => Promise.all([cut('things', THINGS), cut('figs', FIGS)]);
/** ملابس فصول «قبل الموعد» الأولى */
export const young = () => cut('figs_y', FIGS_Y);
/** big صور منفصلة، dual لها نسختا نهار وليل ولا يُحمّل إلا المطلوب */
export const loader = (big, dual) => night => Promise.all([pieces(), ...big.map(get), ...dual.map(n => get(n + (night ? '_night' : '_day')))]);
/** يضع الصورة ومحورها (ax، ay) على الصفر. المحور الافتراضي مركزها */
export const put = (g, n, ax, ay) => { const i = art[n], w = i.width / 3, h = i.height / 3; g.drawImage(i, -(ax ?? w / 2), -(ay ?? h / 2), w, h); };
export const at = (g, n, x, y, { r = 0, s = 1, sy = s, ax, ay } = {}) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1 || sy !== 1) g.scale(s, sy); put(g, n, ax, ay); g.restore(); };
/** ظل ناعم بحدود الصورة نفسها، يُحسب مرة */
export const cast = (g, n, x, y, { r = 0, s = 1, ax, ay, a = .4 } = {}) => {
  const i = art[n], w = i.width / 3, h = i.height / 3, P = 8; let c = made.get(n); if (!c) { c = document.createElement('canvas'); c.width = w + P * 2; c.height = h + P * 2; const q = c.getContext('2d'); q.shadowColor = '#0a0604'; q.shadowBlur = 5; q.shadowOffsetX = 4000; q.drawImage(i, P - 4000, P, w, h); made.set(n, c); }
  g.save(); g.globalAlpha *= a; g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(s, s); g.drawImage(c, -(ax ?? w / 2) - P, -(ay ?? h / 2) - P); g.restore();
};
/** خلفية 620×1100 يقع صفر اللعبة فيها عند (95، 84). تُكبّر من وسطها إن كانت الشاشة أوسع منها */
export const backdrop = (g, n, b, min = 1) => { const X = 215, Y = 466, f = Math.max(min, (X - b.x) / 310, (b.x + b.w - X) / 310, (Y - b.y) / 550, (b.y + b.h - Y) / 550); g.save(); g.translate(X, Y); g.scale(f, f); g.drawImage(art[n], -310, -550, 620, 1100); g.restore(); };
