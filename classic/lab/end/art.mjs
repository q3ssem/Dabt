// رسم الخاتمة الخاص بها: قطع في صورة واحدة، وأرض البيت الواحد وخلفيته. الباقي من «قبل الموعد» و«موعد»
import MAP from './art/pieces.mjs'; import { load as base, pic } from '../before/art.mjs';
let wait = null; const get = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(n)); i.src = new URL(`art/${n}.webp`, import.meta.url); });
const own = () => wait ||= Promise.all([get('pieces'), get('floor_one'), get('bg_one')]).then(([p, f, b]) => { pic.floor_one = f; pic.bg_one = b; for (const [n, [x, y, w, h]] of Object.entries(MAP)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(p, x, y, w, h, 0, 0, w, h); pic['end_' + n] = c; } }).catch(e => { wait = null; throw e; });
export const load = night => Promise.all([base(night), own()]);
/** قطعة وسطها على النقطة، وأطول ضلعيها z */
export const piece = (g, n, x, y, z, r = 0) => { const i = pic['end_' + n]; if (!i) return false; const k = z / Math.max(i.width, i.height); g.save(); g.translate(x, y); if (r) g.rotate(r); g.drawImage(i, -i.width * k / 2, -i.height * k / 2, i.width * k, i.height * k); g.restore(); return true; };
