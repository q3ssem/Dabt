// يثبت كل مرحلة ببحث من الطرفين مستقل عن المولّد، ويقيس النقلات الإجبارية.
import { STAGES } from './stages.mjs'; import { route, moves, won, LAMP } from './rules.mjs';
let bad = 0;
STAGES.forEach((s, i) => {
  const t = Date.now(), r = route(s, s.at, s.lamp), ms = Date.now() - t; let at = s.at.slice(), lamp = s.lamp, forced = 0, sum = 0;
  if (won(s, at, lamp)) bad++; const all = [...s.at, ...s.walls], g = [...s.goal, ...(s.gate < 0 ? [] : [s.gate, s.eye])]; if (new Set(all).size !== all.length || new Set(g).size !== g.length || g.some(p => s.walls.includes(p))) { bad++; console.log('تداخل خانات', i + 1); }
  for (const m of s.sol) { const o = moves(s, at, lamp), push = o.filter(x => x.m < LAMP); sum += o.length; if (push.length <= 1 && m < LAMP) forced++; const h = o.find(x => x.m === m); if (!h) { bad++; console.log('حركة غير قانونية', i + 1, m); break; } at = h.at; lamp = h.lamp; }
  if (!r || r.length !== s.par || s.sol.length !== s.par || !won(s, at, lamp) || forced * 4 > s.par) { bad++; console.log('فشل', i + 1, r?.length); }
  console.log(`مرحلة ${i + 1}: تماثيل ${s.at.length}، أقصر حل ${r?.length}، نقل المصباح ${s.lamps}، إجبارية ${forced}، متوسط الخيارات ${(sum / s.par).toFixed(1)}، البحث ${ms}ms`);
}); process.exit(bad ? 1 : 0);
