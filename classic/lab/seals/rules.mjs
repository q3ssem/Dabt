// باب الأختام: القواعد. 12 موضعًا على ثلاث حلقات متقاطعة، كل حلقة ستة مواضع مع الساعة. s[موضع] = رقم الختم أو 0 لقرص أملس.
// المرحلة: at البداية، goal مكان كل ختم، rust حلقات صدئة لا تدور إلا مع الساعة. النقلة m = [الحلقة, 1 مع الساعة أو -1]، وهي سدس دورة.
const h = Math.sqrt(3) / 2; export const CEN = [[-.5, h / 3 * 2 * .5], [.5, h / 3 * 2 * .5], [0, -h / 3 * 2]].map(([x, y]) => [x, y]);
export const POS = [], RING = CEN.map(([cx, cy]) => Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3, x = cx + Math.cos(a), y = cy + Math.sin(a); let k = POS.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < .01); if (k < 0) k = POS.push([x, y]) - 1; return k; }));
export const fresh = st => st.at.slice();
export const apply = (st, s, [r, d]) => { if (d < 0 && st.rust?.includes(r)) return null; const o = s.slice(), a = RING[r]; for (let i = 0; i < 6; i++) o[a[(i + d + 6) % 6]] = s[a[i]]; return o; };
export const moves = (st, s) => [0, 1, 2].flatMap(r => [1, -1].map(d => ({ m: [r, d], s: apply(st, s, [r, d]) }))).filter(x => x.s);
export const won = (st, s) => st.goal.every((g, i) => !g || s[i] === g);
export const key = s => s.join('');
