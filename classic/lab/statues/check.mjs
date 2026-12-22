// يثبت كل مرحلة ببحث كامل مستقل عن المولّد، ويقيس النقلات الإجبارية.
import { STAGES } from './stages.mjs'; import { route, moves, step, won } from './rules.mjs';
let bad = 0;
STAGES.forEach((s, i) => {
  const r = route(s, s.at, s.lamp); let at = s.at.slice(), lamp = s.lamp, forced = 0, sum = 0;
  for (const m of s.sol) { const o = moves(s, at, lamp), push = o.filter(x => x.m < 100); sum += o.length; if (push.length <= 1 && m < 100) forced++; const h = o.find(x => x.m === m); if (!h) { bad++; console.log('حركة غير قانونية', i + 1, m); break; } at = h.at; lamp = h.lamp; }
  if (!r || r.length !== s.par || !won(s, at, lamp)) { bad++; console.log('فشل', i + 1, r?.length); }
  console.log(`مرحلة ${i + 1}: أقصر حل ${r.length}، نقل المصباح ${s.lamps}، إجبارية ${forced}، متوسط الخيارات ${(sum / s.par).toFixed(1)}`);
}); process.exit(bad ? 1 : 0);
