// The night at the palace, walked without a screen: hide, touch the fireflies, bring back. Every kind of stage is finished by a hand that remembers.
import rules, { SEAT, OPT } from './rules.js'; import text from './text.js'; import { stages } from '../../check/play.js';
const hand = W => { const a = W.probe(), here = Math.round(a.cam); if (a.phase === 'night' && a.flies.length && !a.lock) return { tap: a.flies[0] }; if (a.lock || a.phase === 'end' || Math.abs(a.cam - here) > .02) return null;
  const go = r => r === here ? null : { drag: r > here ? [[60, 400], [380, 400]] : [[380, 400], [60, 400]] }, at = (t, act) => go(t.r) || act;
  if (a.phase === 'hide' && a.cur) { const f = a.free[a.at * 3 % a.free.length]; return at(f, { drag: [SEAT, [f.x, f.y + 30]] }); } if (a.phase !== 'ask') return null;
  if (a.target) return at(a.target, { tap: [a.target.x, a.target.y] }); if (a.want) return a.want.r === here ? { drag: [[OPT[a.want.i], SEAT[1]], [a.want.x, a.want.y + 30]] } : null;
  if (a.bad.length) { const t = a.bad[0], s = W.spots.find(s => s.r === t.r && s.d.x === t.x && s.d.y === t.y); return at(t, s.o > .9 && s.v ? { drag: [[t.x, t.y], [215, 810]] } : s.want ? null : { tap: [t.x, t.y] }); } return null; };
export default ok => { rules.stages.forEach((s, i) => ok(s.n <= s.rooms * 4, `المرحلة ${i + 1}: أغراض أكثر من المخابئ`)); return stages(rules, ok, { text, hand, linger: 12, only: [0, 1, 3, 4, 7, 9, 13, 16, 20, 25, 29] }); };
