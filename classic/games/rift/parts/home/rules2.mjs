// الفصل 2، الطرقة الثالثة: ليان تلمس، وفادي يعيد كل لمسة بعد ثلاث لمسات. باب مطبخ كل واحد يُفتح حين يقف الآخر عند الساعة.
export const SPOTS = { h: ['clock', 'books', 'plant', 'low', 'tea', 'chair', 'chest', 'k', 'w'], k: ['plates', 'stove', 'pans', 'drawers', 'basket', 'jug', 'barrel', 'table', 'crate', 'h'], w: ['desk', 'hearth', 'wardrobe', 'yarn', 'corner', 'bench', 'seat', 'scope', 'h'] };
export const WATCH = 'drawers', COMB = 'plates', BREAD = 'basket', NOTE = 'books';
export const fresh = () => ({ room: { L: 'h', F: 'h' }, at: { L: '', F: '' }, q: [], watch: 0, comb: 0, bread: 0, note: 0, knocks: 0, done: 0 });
/** act(s, ما تلمسه ليان) → { s, L: حدث ليان، f: ما فعله فادي (أو لا شيء)، F: حدثه } */
export function act(s0, id) {
  const s = structuredClone(s0); if (s.done || !SPOTS[s.room.L].includes(id)) return null;
  const f = s.q.length === 3 ? s.q.shift() : null, can = f && SPOTS[s.room.F].includes(f), was = { ...s.room }; s.q.push(id); s.at.L = id; if (can) s.at.F = f; let L = 'touch', F = f ? can ? 'touch' : 'lost' : '';
  // فادي أولًا، والاثنان في اللحظة نفسها
  const openF = was.L === 'h' && id === 'clock', openL = was.F === 'h' && s.at.F === 'clock';
  if (can) { if (f === 'k') { if (openF) { s.room.F = 'k'; F = 'enter'; s.knocks = 0; } else { s.knocks++; F = 'knock'; } } else s.knocks = 0; if (f === 'w') { s.room.F = 'w'; F = 'enter'; } if (f === 'h') { s.room.F = 'h'; F = 'exit'; s.at.F = ''; } if (was.F === 'k' && f === COMB && !s.comb) { s.comb = 1; F = 'comb'; } if (was.F === 'h' && f === NOTE && !s.note) { s.note = 1; F = 'note'; } }
  if (id === 'k') { if (openL) { s.room.L = 'k'; L = 'enter'; } else L = 'knock'; } if (id === 'w') { s.room.L = 'w'; L = 'enter'; }
  if (id === 'h') { if (s.knocks === 3 && was.L === 'k' && s.watch && s.comb) { s.done = 1; L = 'heard'; } else { s.room.L = 'h'; L = 'exit'; s.at.L = ''; } }
  if (was.L === 'k' && id === WATCH && !s.watch) { s.watch = 1; L = 'watch'; } if (was.L === 'k' && id === BREAD && !s.bread) { s.bread = 1; L = 'bread'; }
  return { s, L, f, F };
}
/** طريق مضمون للتلميح: أقصر تتابع من هذه الحالة إلى الهدف التالي. يرجع أول لمسة فيه */
export function next(s0, goal = s => s.done || (!s0.comb && s.comb) || (!s0.watch && s.watch && s0.comb), max = 60000) {
  const key = s => [s.room.L, s.room.F, s.at.F === 'clock' ? 1 : 0, s.q.map(slim).join(), s.watch, s.comb, Math.min(3, s.knocks)].join('|'), slim = x => ['clock', 'k', 'h', 'w', WATCH, COMB].includes(x) ? x : '-', Q = [[s0, null]], seen = new Set([key(s0)]);
  for (let i = 0; i < Q.length && i < max; i++) { const [s, one] = Q[i]; for (const id of s.room.L === 'h' ? ['clock', 'k', 'tea', 'low', 'w'] : s.room.L === 'k' ? [WATCH, COMB, 'h', 'jug', 'table'] : ['h', 'desk']) { const r = act(s, id); if (!r) continue; const first = one || id; if (goal(r.s)) return first; const k = key(r.s); if (!seen.has(k)) { seen.add(k); Q.push([r.s, first]); } } }
  return null;
}
