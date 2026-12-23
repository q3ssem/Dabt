// The full search proves each stage: solvable, and its par is the true least.
import { LOW, TOP, next, route } from './rules.js'; import stages from './stages.js'; import text from './text.js';
export default ok => { stages.forEach((s, i) => { const a = { p: LOW, t: 0, got: 0 }; let p = a; for (const z of s.sol) { p = next(s, p, z); if (!p) break; } ok(p?.p === TOP, `المرحلة ${i + 1}: الحل المكتوب لا يصل`); ok(route(s, a)?.length === s.par && s.sol.length === s.par, `المرحلة ${i + 1}: الأقل المكتوب`); }); ok(stages.length === 12 && text.names.length === 12, 'اثنتا عشرة مرحلة بأسمائها'); };
