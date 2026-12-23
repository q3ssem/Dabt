// The full search proves each stage: solvable, and its par is the true least.
import { FOES, route } from './rules.js'; import stages from './stages.js'; import text from './text.js';
export default ok => { stages.forEach((s, i) => { const r = route(s, s.on, s.at); ok(r?.length === s.par, `المرحلة ${i + 1}: الأقل ${r?.length} والمكتوب ${s.par}`); }); ok(FOES.every(f => text.why[f.join('-')]), 'لكل عدوين جملة'); ok(stages.length === 30 && new Set(text.names).size === 30, 'ثلاثون مرحلة بأسماء مختلفة'); };
