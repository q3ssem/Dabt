// صور الذكريات والشخصيتين: تحميل وقص ووضع.
import THINGS from './art/things.mjs'; import FIGS from './art/figs.mjs'; import FIGS_Y from './art/figs_y.mjs';
const wait = {};
/** الصور المحمّلة بأسمائها، ومقاسها ثلاثة أضعاف النقاط */
export const art = {};
const get = n => wait[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(art[n] = i); i.onerror = () => { delete wait[n]; no(Error(n)); }; i.src = new URL(`art/${n}.webp`, import.meta.url); });
/** القطع الصغيرة في صورة واحدة، تُقص مرة عند التحميل */
const cut = (file, map) => wait['cut_' + file] ||= get(file).then(i => { for (const [n, [x, y, w, h]] of Object.entries(map)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); art[n] = c; } delete art[file]; }).catch(e => { delete wait['cut_' + file]; throw e; });
/** صور كاملة بأسمائها */
export const grab = (...n) => Promise.all(n.map(get));
/** ما يحتاجه البيت وحده: الأغراض والشخصيتان */
export const few = () => Promise.all([cut('things', THINGS), cut('figs', FIGS)]);
/** ملابس فصول «قبل الموعد» الأولى */
export const young = () => cut('figs_y', FIGS_Y);
/** يضع الصورة ومحورها (ax، ay) على الصفر. المحور الافتراضي مركزها */
export const put = (g, n, ax, ay) => { const i = art[n], w = i.width / 3, h = i.height / 3; g.drawImage(i, -(ax ?? w / 2), -(ay ?? h / 2), w, h); };
export const at = (g, n, x, y, { r = 0, s = 1, sy = s, ax, ay } = {}) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1 || sy !== 1) g.scale(s, sy); put(g, n, ax, ay); g.restore(); };
