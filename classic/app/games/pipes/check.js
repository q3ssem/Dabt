// The kept answer waters every house without a leak, and the first state does not.
import { solved } from './rules.js'; import stages from './stages.js'; import text from './text.js';
export default ok => { stages.forEach((s, i) => { ok(solved(s, s.sol), `المرحلة ${i + 1}: الحل المكتوب`); ok(!solved(s, s.init), `المرحلة ${i + 1}: تبدأ محلولة`); }); ok(stages.length === 30 && new Set(text.names).size === 30, 'ثلاثون مرحلة بأسماء مختلفة'); };
