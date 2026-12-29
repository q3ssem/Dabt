// الفصل 5، الحروف الغائبة: الرسالة عند فادي بحبرها، ونقاطها عند ليان على أشيائها. 1 نقطة، 2 نقطتان، 3 ثلاث، 4 نقطة تحت الحرف.
export const WORD = [[0, 1, 2], [3, 4, 5, 6], [7], [8, 9], [10, 11], [12], [13, 14]], GOAL = [0, 0, 0, 2, 0, 4, 2, 1, 2, 0, 0, 3, 0, 1, 0];
export const SEAT = [[253, 50, 70], [184, 45, 83], [150, 46, 67], [297, 155, 181], [259, 154, 180], [221, 164, 181], [170, 174, 182], [64, 189, 198], [315, 267, 293], [279, 269, 307], [163, 266, 292], [111, 274, 294], [275, 379, 405], [125, 388, 405], [70, 381, 419]];
/** أين سقطت النقاط في بيت ليان: كل علامة عند شيء تذكره كلمتها */
export const SPOT = { k: { stove: 1, table: 3, crate: 4 }, h: { books: 2, tea: 2 }, w: { yarn: 2, desk: 1 } }, ALL = 7;
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, letter: 0, found: {}, bag: [], tray: [], at: Array(15).fill(0), done: 0 });
export const read = (s, w) => WORD[w].every(i => s.at[i] === GOAL[i]), left = s => ALL - Object.keys(s.found).length;
export function act(s0, w, id) {
  const s = structuredClone(s0), r = s.room[w];
  if (w === 'L' && s.letter && SPOT[r]?.[id] && !s.found[id]) { s.found[id] = 1; s.bag.push(SPOT[r][id]); return { s, ev: 'dot', k: SPOT[r][id] }; }
  if (w === 'L' && r === 'h' && id === 'rift' && s.bag.length) { s.tray.push(...s.bag); s.bag = []; return { s, ev: 'sent' }; }
  if (w === 'F' && r === 'k' && id === 'table') { if (!s.letter) { s.letter = 1; return { s, ev: 'letter' }; } return { s, ev: 'open' }; }
  return null;
}
/** علامة من الدرج إلى حرف، أو من حرف إلى حرف، أو من حرف إلى الدرج (to = -1). from: { tray } أو { seat } */
export function put(s0, from, to) {
  const s = structuredClone(s0), k = from.tray !== undefined ? s.tray[from.tray] : s.at[from.seat]; if (!k || from.seat === to) return null; if (from.tray !== undefined) { if (to < 0) return null; s.tray.splice(from.tray, 1); } else s.at[from.seat] = 0;
  if (to < 0) s.tray.push(k); else { const was = s.at[to]; s.at[to] = k; if (was) { if (from.seat !== undefined) s.at[from.seat] = was; else s.tray.push(was); } } s.done = +GOAL.every((g, i) => g === s.at[i]); return { s, done: s.done };
}
/** تلميح: حرف ناقص وعلامته، من الدرج أولًا */
export const next = s => { const i = GOAL.findIndex((g, i) => g && s.at[i] !== g && (s.tray.includes(g) || s.at.some((a, j) => a === g && GOAL[j] !== g))); return i < 0 ? null : { seat: i, k: GOAL[i] }; };
