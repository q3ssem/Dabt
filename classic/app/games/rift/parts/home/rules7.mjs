// الفصل 7، موعد العشاء: ساعة كل واحد تحرّك وقت بيت الآخر. 0 الثامنة، 1 التاسعة، 2 العاشرة، 3 الثالثة وعشر. ما في اليد يعود إلى ساعته إن تغيّرت قبل أن يوضع.
export const OTHER = { L: 'F', F: 'L' }, NOW = 3, THING = { battery: { w: 'F', hour: 2, at: ['h', 'low'] }, spoons: { w: 'L', hour: 0, at: ['k', 'drawers'] }, candle: { w: 'L', hour: 1, at: ['h', 'tea'] }, plate: { w: 'F', hour: 0, at: ['k', 'plates'] } }, SET = ['spoons', 'candle', 'plate'];
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, clk: { L: NOW, F: NOW }, bat: 0, laid: {}, done: 0 });
export const hour = (s, w) => s.clk[OTHER[w]], full = s => SET.every(n => s.laid[n]);
/** هل يظهر الشيء هنا الآن؟ */
export const here = (s, n) => { const t = THING[n]; return hour(s, t.w) === t.hour && s.hand[t.w] !== n && !s.laid[n] && !(n === 'battery' && s.bat); };
export function act(s0, w, id) {
  const s = structuredClone(s0), r = s.room[w];
  if (r === 'h' && id === 'clock') { if (w === 'F' && !s.bat) { if (s.hand.F !== 'battery') return { why: 'dead' }; s.hand.F = null; s.bat = 1; return { s, ev: 'battery' }; } return { s, ev: 'clock' }; }
  if (r === 'k' && id === 'table') { const n = s.hand[w]; if (n && SET.includes(n)) { s.hand[w] = null; s.laid[n] = 1; return { s, ev: 'lay', n }; } if (!full(s)) return n ? null : { why: 'more' }; if (hour(s, 'L') || hour(s, 'F')) return { why: 'hour' }; if (s.room[OTHER[w]] !== 'k') return { why: 'alone' }; s.done = 1; return { s, ev: 'done' }; }
  const n = Object.keys(THING).find(k => THING[k].w === w && THING[k].at[0] === r && THING[k].at[1] === id && here(s, k)); if (!n) return null; if (s.hand[w]) return { why: 'full' }; s.hand[w] = n; return { s, ev: 'take', n };
}
/** يدير ساعة w إلى v. lost ما عاد إلى ساعته من يد الآخر */
export function turn(s0, w, v) { const s = structuredClone(s0), o = OTHER[w], lost = s.clk[w] !== v ? s.hand[o] : null; s.clk[w] = v; if (lost) s.hand[o] = null; return { s, lost }; }
/** الخطوة التالية: [من، ماذا، قيمة] */
export function next(s) {
  if (!s.bat) { if (s.hand.F === 'battery') return ['F', 'clock']; return hour(s, 'F') === 2 ? ['F', 'low'] : ['L', 'turn', 2]; }
  for (const w of ['L', 'F']) if (s.hand[w]) return [w, 'table'];
  for (const n of SET) if (!s.laid[n]) { const t = THING[n]; return hour(s, t.w) === t.hour ? [t.w, t.at[1]] : [OTHER[t.w], 'turn', t.hour]; }
  for (const w of ['L', 'F']) if (s.clk[w]) return [w, 'turn', 0]; return [s.room.L !== 'k' ? 'L' : s.room.F !== 'k' ? 'F' : 'L', 'table'];
}
