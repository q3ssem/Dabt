// The kept answer brings the water to the house without a leak, the first state does not, and no other answer exists.
import { solved, rot, D, HOME, well } from './rules.js'; import stages from './stages.js'; import text from './text.js';
const forms = b => [...new Set([b, rot(b), rot(rot(b)), rot(rot(rot(b)))])];
/** every way the water can run without an open end, counted up to two */
function answers(s) {
  const m = new Array(54).fill(0), src = well(s), need = new Set([src]); let n = 0;
  const near = (i, d) => { const r = (i / 6 | 0) + D[d][0], c = i % 6 + D[d][1]; return r < 0 || c < 0 || r > 8 || c > 5 ? -1 : r * 6 + c; };
  const fits = i => forms(s.sol[i]).filter(o => { for (let d = 0; d < 4; d++) { const q = near(i, d), on = o >> d & 1; if (i === src && d === 2) { if (!on) return false; } else if (q < 0) { if (on && !(i === HOME && !d)) return false; } else if (m[q] && (m[q] >> (d ^ 2) & 1) !== on) return false; } return true; });
  const go = () => { let b = -1, best = null; for (const i of need) { const f = fits(i); if (!f.length) return; if (!best || f.length < best.length) { b = i; best = f; } } if (b < 0) { if (m[HOME] & 1) n++; return; }
    need.delete(b); for (const o of best) { m[b] = o; const add = []; for (let d = 0; d < 4; d++) if (o >> d & 1) { const q = near(b, d); if (q >= 0 && !m[q] && !need.has(q)) { need.add(q); add.push(q); } } go(); for (const q of add) need.delete(q); m[b] = 0; if (n > 1) break; } need.add(b); };
  go(); return n;
}
export default ok => { stages.forEach((s, i) => { ok(solved(s, s.sol), `المرحلة ${i + 1}: الحل المكتوب`); ok(!solved(s, s.init), `المرحلة ${i + 1}: تبدأ محلولة`); ok(answers(s) === 1, `المرحلة ${i + 1}: حل واحد`); ok(s.fixed.every(j => s.sol[j] === s.init[j] && [5, 10].includes(s.sol[j])), `المرحلة ${i + 1}: المثبتة مستقيمة وفي مكانها`); }); ok(stages.length === 30 && new Set(text.names).size === 30, 'ثلاثون مرحلة بأسماء مختلفة'); };
