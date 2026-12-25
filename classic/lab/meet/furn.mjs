// فرشتا البيتين
import MAP from './art/furn.mjs';
const P = {}; let wait = null;
export const load = () => wait ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { for (const [n, [x, y, w, h]] of Object.entries(MAP)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); P[n] = c; } ok(); }; i.onerror = () => { wait = null; no(Error('furn')); }; i.src = new URL('art/furn.webp', import.meta.url); });
/** سجادة ممدودة على الأرض */
export const rug = (g, r, x, y, s = 1, a = .92) => { const i = P['ab'[r] + 13], w = i.width / 3 * s, h = i.height / 3 * s; g.save(); g.globalAlpha *= a; g.shadowColor = 'rgba(20,8,2,.45)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.drawImage(i, x - w / 2, y - h / 2, w, h); g.restore(); };
