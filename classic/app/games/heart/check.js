// The search in the rules proves each stage: solvable, and its par is the true least.
import { route, flow, torque, lit } from './rules.js'; import stages from './stages.js'; import text from './text.js';
export default ok => {
  stages.forEach((s, i) => { const r = route(s, s.init, 0); ok(r && r.length === s.par, `المرحلة ${i + 1}: الأقل ${r?.length} والمكتوب ${s.par}`); let L = s.init.slice(), w = 0; for (const m of s.sol) { if (m[0] === 'w') w = +m.slice(1); else { const f = flow(s, L, w, +m[1]); ok(f.n > 0, `المرحلة ${i + 1}: خطوة لا تفعل شيئًا`); L[f.a] -= f.n; L[f.b] += f.n; } ok(Math.abs(torque(s, L, w)) <= s.lim, `المرحلة ${i + 1}: تجاوز الخط الأحمر`); } ok(lit(s, L, w), `المرحلة ${i + 1}: الحل المكتوب لا يضيء`); });
  ok(!!text.noWay, 'وضع بلا طريق له جواب عند طلب التلميح');
  ok(stages.length === 15 && text.names.length === 15 && text.notes.length === 15, 'خمس عشرة مرحلة بأسمائها ورسائلها');
};
