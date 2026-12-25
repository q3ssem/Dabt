// A full search by the very rules of the game proves each stage; and that the weights, the bottle, the gate and the magnet each change the answer.
import * as R from './rules.js'; import stages from './stages.js';
/** the length of the shortest answer, and how many states were looked at */
export function least(st) { const s0 = R.fresh(st), D = new Map([[R.key(s0), 0]]), q = [s0]; for (const a of q) { const e = D.get(R.key(a)); if (R.won(st, a)) return [e, D.size]; for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, e + 1); q.push(n.s); } } } return [null, D.size]; }
const has = v => v !== undefined, len = st => least(st)[0];
export default ok => {
  stages.forEach((st, i) => {
    const say = t => `المرحلة ${i + 1}: ${t}`, c = [...st.walls, st.lock, ...(has(st.gate) ? [st.gate, st.plate] : []), ...(has(st.mag) ? [st.mag] : [])], body = st.at.flatMap((p, k) => R.cells(st, k, p)); ok(new Set(c).size === c.length && new Set(body).size === body.length && !body.some(p => st.walls.includes(p)), say('تداخل'));
    ok(!R.fall(st, st.at, 0, R.opened(st, st.at)).dist.some(Boolean) && !R.onMag(st, st.at).length, say('البداية غير مستقرة')); let s = R.fresh(st), run = 0, most = 0, last = 0; for (const m of st.sol) { run = m === last ? run + 1 : 1; last = m; most = Math.max(most, run); s &&= R.apply(st, s, m); } ok(s && R.won(st, s) && st.sol.length === st.par && most <= 4, say('الحل المكتوب')); const d = len(st); ok(d === st.par, say(`الأقل ${d} والمكتوب ${st.par}`));
    const { glass, gate, plate, mag, ...bare } = st, solo = { ...bare, pieces: [[1, 1]], at: [st.at[0]] }; solo.at = R.fall(solo, solo.at, 0).at; ok(len(solo) === null, say('المفتاح يصل وحده')); if (has(glass)) { const e = len({ ...st, glass: undefined }); ok(e !== null && e <= st.par - 2, say('القارورة بلا أثر')); }
    if (has(gate)) { const o = len({ ...st, gate: undefined, plate: undefined }), w = len({ ...st, gate: undefined, plate: undefined, walls: [...st.walls, gate] }); ok(o !== d && (w === null || w > d), say('البوابة بلا أثر')); } if (has(mag)) { let n = 0, q = R.fresh(st); for (const m of st.sol) { const u = R.turn(st, q, m); n += u.held.length; q = u; } ok(len({ ...st, mag: undefined }) === null && n >= 2, say('المغناطيس بلا أثر')); }
  });
  ok(stages.length === 15, 'خمس عشرة مرحلة');
};
