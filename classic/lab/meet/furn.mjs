// أثاث البيتين: العائقان المتجاوران يصيران قطعة واحدة كبيرة. الأماكن كما هي في المرحلة، والشكل وحده يتغير
import MAP from './art/furn.mjs';
const P = {}, SH = new Map(); let wait = null;
export const load = () => wait ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { for (const [n, [x, y, w, h]] of Object.entries(MAP)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); P[n] = c; } ok(); }; i.onerror = () => { wait = null; no(Error('furn')); }; i.src = new URL('art/furn.webp', import.meta.url); });
const shadow = n => { let c = SH.get(n); if (!c) { const i = P[n], w = i.width / 3, h = i.height / 3; c = document.createElement('canvas'); c.width = w + 16; c.height = h + 16; const q = c.getContext('2d'); q.shadowColor = '#0a0604'; q.shadowBlur = 5; q.shadowOffsetX = 4000; q.drawImage(i, 8 - 4000, 8, w, h); SH.set(n, c); } return c; };
/** قطعة وقدماها على النقطة */
export const stand = (g, n, x, y) => { const i = P[n], w = i.width / 3, h = i.height / 3; g.save(); g.globalAlpha *= .3; g.fillStyle = '#1a0c06'; g.beginPath(); g.ellipse(x + 2, y - 1, w * .5, 4.5, 0, 0, 7); g.fill(); g.restore(); g.save(); g.globalAlpha *= .42; g.drawImage(shadow(n), x - w / 2 - 5, y - h - 4); g.restore(); g.drawImage(i, x - w / 2, y - h, w, h); };
/** سجادة ممدودة على الأرض */
export const rug = (g, r, x, y, s = 1, a = .92) => { const i = P['ab'[r] + 13], w = i.width / 3 * s, h = i.height / 3 * s; g.save(); g.globalAlpha *= a; g.shadowColor = 'rgba(20,8,2,.45)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.drawImage(i, x - w / 2, y - h / 2, w, h); g.restore(); };
/** زوايا النحاس على إطار اللوح */
export const corners = (g, x, y, w, h, only = [0, 1, 2, 3]) => { const i = P.corner; for (const k of only) { g.save(); g.translate(k % 2 ? x + w : x, k > 1 ? y + h : y); g.scale(k % 2 ? -1 : 1, k > 1 ? -1 : 1); g.drawImage(i, 0, 0, 44, 44); g.restore(); } };
const memo = new WeakMap();
/** يوزّع الأثاث على الجدران: [الخانات، الاسم، مركز القدمين بالخانات]. side يعطي 0 للدافئ و1 للبارد. no أرقام لا تُستعمل */
export function arrange(walls, { k = 0, side = () => 0, no = [], single = false } = {}) {
  const key = k + '|' + side(0) + side(6) + side(62) + no + single; let m = memo.get(walls); if (!m) memo.set(walls, m = {}); if (m[key]) return m[key];
  const left = new Set(walls), out = [], cnt = {}, take = (r, list, seed) => { const L = list.filter(q => !no.includes(q)); let b = L[seed % L.length]; for (let i = 0; i < L.length; i++) { const q = L[(seed + i) % L.length]; if ((cnt[r + '-' + q] || 0) < (cnt[r + '-' + b] || 0)) b = q; } cnt[r + '-' + b] = (cnt[r + '-' + b] || 0) + 1; return 'ab'[r] + b; }, S = [...walls].sort((a, b) => a - b), can = (a, b) => left.has(b) && side(a) === side(b), deg = c => [c % 7 ? c - 1 : -1, c % 7 < 6 ? c + 1 : -1, c - 7, c + 7].filter(q => q >= 0 && can(c, q));
  // الأقل جيرانًا أولًا، فلا تبقى خانة وحيدة بجانب قطعة كبيرة
  if (!single) for (;;) { let c = -1, n = 9; for (const q of S) if (left.has(q)) { const d = deg(q).length; if (d && d < n) { n = d; c = q; } } if (c < 0) break; const o = deg(c).sort((a, b) => deg(a).length - deg(b).length || a - b)[0], a = Math.min(c, o), b = Math.max(c, o), r = side(a); left.delete(a); left.delete(b); const flat = b === a + 1; out.push([[a, b], take(r, flat ? [9, 10] : [11, 12], a + k), flat ? [a % 7 + 1, (a / 7 | 0) + 1] : [a % 7 + .5, (b / 7 | 0) + 1]]); }
  for (const c of S) if (left.has(c)) out.push([[c], take(side(c), [1, 3, 4, 6, 5, 8, 2, 7], c * 3 + k), [c % 7 + .5, (c / 7 | 0) + 1]]);
  return m[key] = out.sort((a, b) => a[2][1] - b[2][1]);
}
/** يرسم المرتَّب، أو يضيفه إلى قائمة العمق L بارتفاع مركز خانته السفلى */
export const furnish = (g, list, x0, y0, L) => { for (const [, n, [u, v]] of list) { const x = x0 + u * 50, y = y0 + v * 50 - 2, f = () => stand(g, n, x, y); L ? L.push([y - 23, f]) : f(); } };
