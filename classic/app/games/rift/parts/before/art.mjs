// رسم لوح «قبل الموعد»: قطعه في صورة واحدة، والأرضية والإطار والخلفية ملف لكل فصل. الشخصيتان وأشياؤهما المشتركة من مجلد «موعد».
import MAP from './art/board.mjs'; import { loader as base, young } from '../meet/art.mjs';
export const pic = {}; const wait = {}, get = n => wait[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(pic[n] = i); i.onerror = () => { delete wait[n]; no(Error(n)); }; i.src = new URL(`art/${n}.webp`, import.meta.url); });
const cut = () => wait.cut ||= get('board').then(i => { for (const [n, [x, y, w, h]] of Object.entries(MAP)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); pic[n] = c; } });
/** قطع اللوح وحدها، للبيت */
export const board = () => cut().then(() => pic);
const own = base(['house', 'home', 'mix', ...['warm', 'cool', 'street', 'newhome', 'kitchen', 'apart', 'stone'].map(n => 'place_' + n)], []);
export const load = night => Promise.all([own(night), young(), cut()]);
/** قطعة ومحورها على النقطة، ومقاسها ثلث البكسل */
export const put = (g, n, x, y, { ax, ay, s = 1, r = 0 } = {}) => { const i = pic[n]; if (!i) return false; const w = i.width / 3, h = i.height / 3; g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(s, s); g.drawImage(i, -(ax ?? w / 2), -(ay ?? h / 2), w, h); g.restore(); return true; };
const dark = new Map();
/** ظل ناعم بحدود القطعة */
export const shade = (g, n, x, y, { ax, ay, a = .42 } = {}) => { const i = pic[n]; if (!i) return; let c = dark.get(n); const w = i.width / 3, h = i.height / 3; if (!c) { c = document.createElement('canvas'); c.width = w + 16; c.height = h + 16; const q = c.getContext('2d'); q.shadowColor = '#0a0604'; q.shadowBlur = 5; q.shadowOffsetX = 4000; q.drawImage(i, 8 - 4000, 8, w, h); dark.set(n, c); } g.save(); g.globalAlpha *= a; g.drawImage(c, x - (ax ?? w / 2) - 8, y - (ay ?? h / 2) - 8); g.restore(); };
