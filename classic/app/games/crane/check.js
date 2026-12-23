// The kept answer turns the first stacks into the wanted ones, never too high, in the stated least number of moves.
import rules from './rules.js'; import text from './text.js'; import { stages } from '../../check/play.js';
export default ok => {
  rules.stages.forEach((s, i) => { const t = s.a.map(v => v.slice()); let high = false; for (const [a, b] of s.sol) { t[b].push(t[a].pop()); high ||= t[b].length > s.cap; } ok(!high && JSON.stringify(t) === JSON.stringify(s.b) && s.sol.length === s.min, `المرحلة ${i + 1}: الحل المكتوب`); });
  return stages(rules, ok, { text });
};
