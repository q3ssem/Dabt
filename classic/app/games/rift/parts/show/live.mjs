// اللوحة الحية (R36): قطع صغيرة فوق اللوحة تجعل العين ترمش والفم يتكلم والأداة تتبع الإصبع. بلا قطع تبقى اللوحة كما هي.
import { PIECES } from './pieces.mjs';
import { MOODS } from './moods.mjs';
/** السحب: إلى أين تنزاح الأداة ببكسل لوحة عرضها 1568، وsh ظلها على الأرض. وflame لهب يضيء ما حوله ما دامت قطعة start ظاهرة */
const TO = { c04_b1: { d: [-336, 0] }, m1a: { d: [-170, 16], sh: 1 }, m6b: { d: [340, 92] }, m7b: { flame: [861, 838] } };
const kept = new Map();
/** القطع إضافة: إن لم تصل فالحوار يعمل بلوحته */
export const pieces = id => { if (!PIECES[id]) return Promise.resolve(null); let q = kept.get(id); if (!q) { q = (async () => { const i = new Image(); i.src = new URL(`art/live/${id}.webp`, import.meta.url).href; await i.decode(); return i; })().catch(() => { kept.delete(id); return null; }); kept.set(id, q); if (kept.size > 3) kept.delete(kept.keys().next().value); } return q; };
const H = 1864, W = 1240, pc = (v, a) => v / a * 100 + '%';
/** يركّب القطع على إطار اللوحة. show(اسم، ظهورها، إزاحتها) */
export function body(frame, id, sheet) {
  const D = PIECES[id]; if (!D || !sheet) return null; const el = {}, now = {}, to = TO[id];
  const make = n => { const [ax, ay, w, h, x, y] = D.p[n], c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(sheet, ax, ay, w, h, 0, 0, w, h); c.style.cssText = `position:absolute;left:${pc(x, W)};top:${pc(y, H)};width:${pc(w, W)};height:${pc(h, H)};opacity:0`; return c; };
  const ORDER = ['start', 'start1', 'empty', 'mid', 'end', 'x1L', 'x1F', 'x2L', 'x2F', 'eL', 'eF', 'mL', 'mF', 'item'], names = Object.keys(D.p).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)); let sh = null;
  for (const n of names) { if (n === 'item' && to?.sh) { const [, , w, h, x, y] = D.p.item; sh = document.createElement('div'); sh.style.cssText = `position:absolute;left:${pc(x - w * .06, W)};top:${pc(y + h * .8, H)};width:${pc(w * 1.12, W)};height:${pc(h * .3, H)};opacity:0;background:radial-gradient(closest-side,rgba(18,8,4,.75),rgba(18,8,4,0))`; frame.append(sh); } frame.append(el[n] = make(n)); }
  const show = (n, o = 1, dx = 0, dy = 0) => { const c = el[n]; if (!c) return; const k = `${o.toFixed(2)},${dx.toFixed(1)},${dy.toFixed(1)}`; if (now[n] === k) return; now[n] = k; for (const q of n === 'item' && sh ? [c, sh] : [c]) { q.style.opacity = o; q.style.transform = dx || dy ? `translate(${dx}px,${dy}px)` : ''; } };
  const fade = {}, wink = { L: 1.5 + Math.random() * 2, F: 2.5 + Math.random() * 3 };
  return { has: n => !!el[n], show, to: to?.d, flame: to?.flame, glow: () => +el.start?.style.opacity || 0,
    /** الوجوه: رمشة كل بضع ثوان، والفم يتحرك مع الكلمات. من رُسم فمه مفتوحًا يغلقه حين يتكلم الآخر */
    mood: { L: 'P', F: 'P' },
    face(t, spk, talking, mood, dt) { if (mood && (spk === 'L' || spk === 'F')) this.mood[spk] = MOODS[id]?.[spk]?.[mood] || 'P'; if (spk === 'T') Object.assign(this.mood, MOODS[id]?.T);
      for (const w of ['L', 'F']) for (const x of ['x1', 'x2']) if (el[x + w]) { const k = x + w; fade[k] = Math.max(0, Math.min(1, (fade[k] || 0) + (this.mood[w] === x ? dt : -dt) * 4)); show(k, fade[k]); }
      for (const w of ['L', 'F']) { if (t > wink[w] + .13) wink[w] = t + 2.2 + Math.random() * 3.6; show('e' + w, t > wink[w] ? 1 : 0); const shut = D.shut?.includes(w), me = spk === w; show('m' + w, me && talking ? (Math.sin(t * 19) + Math.sin(t * 11.3) > 0 ? 1 : 0) : shut && (spk === 'L' || spk === 'F') && !me ? 1 : 0); } } };
}
