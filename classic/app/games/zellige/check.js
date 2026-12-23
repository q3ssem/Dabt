// The kept answer of every stage rebuilds the pattern in the stated number of moves.
import { shift } from './rules.js'; import stages from './stages.js'; import text from './text.js';
export default ok => { stages.forEach((s, i) => { let m = [...s.start]; for (const [c, k, d] of s.sol) m = shift(m, c, k, d); ok(m.join('') === s.goal && s.sol.length === s.par, `المرحلة ${i + 1}: الحل المكتوب`); }); ok(stages.length === 12 && text.names.length === 12, 'اثنتا عشرة مرحلة بأسمائها'); };
