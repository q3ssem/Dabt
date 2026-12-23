// The game's own answer finishes every stage; each piece is one whole and together they fill the board.
import rules from './rules.js'; import text from './text.js'; import { stages } from '../../check/play.js';
export default ok => {
  rules.stages.forEach((s, i) => { ok(s.g.length === s.w * s.h, `المرحلة ${i + 1}: مقاس اللوح`); for (let k = 0; k < s.n; k++) { const c = [...s.g].flatMap((v, j) => v === String.fromCharCode(65 + k) ? [j] : []), seen = new Set([c[0]]); for (const j of seen) for (const n of [j % s.w ? j - 1 : -1, j % s.w < s.w - 1 ? j + 1 : -1, j - s.w, j + s.w]) if (c.includes(n)) seen.add(n); ok(c.length && seen.size === c.length, `المرحلة ${i + 1}: قطعة ${k + 1} مقطوعة`); } });
  return stages(rules, ok, { text });
};
