// قواعد البيت، الفصل الأول: بيت واحد بنسختين. الصندوق نفسه في البيتين، فمن يدفعه يحرّكه عند الآخر.
// الغرف: h الصالة، k المطبخ، w غرفة العمل. موضع الصندوق: k يسدّ المطبخ، w يسدّ غرفة العمل، m عند الشق.
export const OTHER = { L: 'F', F: 'L' };
export const fresh = (rnd = Math.random) => { const p = [0, 1, 2, 3, 4], code = []; while (code.length < 3) code.push(p.splice(Math.floor(rnd() * p.length), 1)[0]); return { room: { L: 'h', F: 'h' }, chest: 'k', hand: { L: null, F: null }, rift: { L: null, F: null }, glasses: 0, shawl: 0, open: 0, blow: 0, saw: 0, plan: 0, grip: null, done: 0, mem: { scratch: 0, flower: 0 }, code }; };
/** هل الباب مسدود؟ من الداخل والخارج معًا */
export const shut = (s, room) => s.chest === room;
/** الضوء في غرفة عمل ليان من نار فادي، ما دام ينفخ */
export const lit = s => s.blow === 1;
export const calm = s => s.glasses === 2 && s.shawl === 2;
const no = why => ({ ok: 0, why }), yes = (s, ev) => ({ ok: 1, s, ev });
/** act(s, من، ماذا) لا يغيّر s. يرجع الحالة الجديدة وما حدث، أو سبب المنع */
export function act(s0, w, what) {
  const s = structuredClone(s0), o = OTHER[w], r = s.room[w]; if (s.done) return no('done'); if (w === 'F' && what !== 'stove') s.blow = 0; if (what !== 'chest' && s.grip === w) s.grip = null;
  switch (what) {
    case 'leave': return yes(s, 'leave');
    case 'k': case 'w': if (r !== 'h') return no('far'); if (shut(s, what)) return no('blocked'); s.room[w] = what; return yes(s, 'enter');
    case 'h': if (r === 'h') return no('far'); if (shut(s, r)) return no('locked'); s.room[w] = 'h'; return yes(s, 'enter');
    case 'chest': if (r !== 'h') return no('far');
      if (s.chest === 'm') { if (!s.grip || s.grip === w) { s.grip = w; return yes(s, 'grip'); } s.done = 1; return yes(s, 'done'); }
      if (calm(s)) { s.chest = 'm'; s.grip = w; return yes(s, 'middle'); }
      s.chest = s.chest === 'k' ? 'w' : 'k'; return yes(s, s.room[o] === s.chest ? 'trap' : 'slide');
    case 'glasses': if (w !== 'L' || r !== 'w' || s.glasses) return no('far'); if (s.hand.L) return no('full'); s.glasses = 1; s.hand.L = 'glasses'; return yes(s, 'take');
    case 'sampler': if (w !== 'L' || r !== 'w') return no('far'); if (!lit(s)) return no('dark'); s.saw = 1; return yes(s, 'code');
    case 'plan': if (w !== 'F' || r !== 'w') return no('far'); if (s.glasses < 2) return no('blind'); s.plan = 1; return yes(s, 'plan');
    case 'stove': if (w !== 'F' || r !== 'k') return no('far'); s.blow = 1; return yes(s, s.room.L === 'w' ? 'fire_seen' : 'fire');
    case 'lock': if (w !== 'F' || r !== 'w' || s.open) return no('far'); if (s.glasses < 2) return no('blind'); return yes(s, 'lock');
    case 'unlock': if (w !== 'F' || r !== 'w' || s.glasses < 2 || s.open) return no('far'); if (s.hand.F) return no('full'); s.open = 1; s.shawl = 1; s.hand.F = 'shawl'; return yes(s, 'take');
    case 'rift': if (r !== 'h') return no('far'); if (s.rift[w]) { const t = s.rift[w]; s.rift[w] = null; s[t] = 2; return yes(s, 'get_' + t); } if (!s.hand[w]) return no('empty'); s.rift[o] = s.hand[w]; s.hand[w] = null; return yes(s, 'give');
    case 'scratch': case 'flower': if (r !== 'k' || (what === 'scratch') !== (w === 'L') || s.mem[what]) return no('far'); s.mem[what] = 1; return yes(s, 'memory');
  }
  return no('far');
}
/** الخطوة التالية للتلميح: [من يقوم بها، مفتاح النص] */
export function hint(s) {
  if (s.chest === 'm') return [OTHER[s.grip] || 'F', 'push2']; if (calm(s)) return ['L', 'push1'];
  if (!s.glasses) return ['L', shut(s, 'w') ? 'free_w' : 'glasses']; if (s.hand.L) return ['L', 'give']; if (s.rift.F) return ['F', 'get'];
  if (s.hand.F) return ['F', 'give']; if (s.rift.L) return ['L', 'get'];
  if (!s.saw) { if (!s.plan) return ['F', shut(s, 'w') ? 'free_w' : 'plan']; if (s.room.L !== 'w') return ['L', shut(s, 'w') ? 'free_w' : 'wait']; if (!lit(s)) return ['F', s.room.F === 'k' ? 'fire' : shut(s, 'k') ? 'free_k' : 'fire']; return ['L', 'sampler']; }
  return ['F', shut(s, 'w') ? 'free_w' : 'lock'];
}
