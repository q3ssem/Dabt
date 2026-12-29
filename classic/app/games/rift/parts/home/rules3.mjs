// الفصل 3، اللحن الناقص: نصف الشريط في كل بيت، ثم يعزف فادي أول اللحن على أغراض مطبخه، وتكمله ليان في مطبخها.
export const NOTE = { barrel: 0, stove: 1, pans: 2, plates: 3, jug: 4 }, FREQ = [262, 330, 392, 494, 587];
export const fresh = (rnd = Math.random) => { const seq = []; while (seq.length < 6) { const n = Math.floor(rnd() * 5); if (seq[seq.length - 1] !== n) seq.push(n); } return { room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, put: { L: 0, F: 0 }, tool: { L: 0, F: 0 }, heard: 0, seq, pos: 0, known: { L: {}, F: {} }, done: 0 }; };
export const ready = s => s.put.L && s.put.F;
const TOOL = { L: ['w', 'bench', 'scissors'], F: ['h', 'tea', 'comb'] }, REEL = { L: ['w', 'yarn'], F: ['h', 'low'] };
/** act(s, من، ماذا) → { s, ev } أو { why } أو لا شيء إن لم يكن للفصل شأن به */
export function act(s0, w, id) {
  const s = structuredClone(s0), r = s.room[w], [tr, ti, tn] = TOOL[w], [rr, ri] = REEL[w];
  if (r === tr && id === ti && !s.tool[w] && !s.put[w]) { s.tool[w] = 1; s.hand[w] = tn; return { s, ev: 'tool' }; }
  if (r === rr && id === ri && !s.put[w] && s.hand[w] !== 'reel') { if (!s.tool[w]) return { why: 'stuck' }; s.hand[w] = 'reel'; return { s, ev: 'reel' }; }
  if (r === 'h' && id === 'chest') { if (s.hand[w] === 'reel') { s.hand[w] = null; s.put[w] = 1; return { s, ev: ready(s) ? 'ready' : 'put' }; } if (!ready(s)) return { why: s.put[w] ? 'other' : 'half' }; s.heard = 1; return { s, ev: 'listen' }; }
  if (r === 'k' && id in NOTE) { const n = NOTE[id]; s.known[w][id] = 1; if (!s.heard || s.done) return { s, ev: 'note', n }; const turn = s.pos < 3 ? 'F' : 'L'; if (turn !== w) return { s, ev: 'wait', n }; if (s.seq[s.pos] !== n) { const back = s.pos % 3; s.pos = s.pos < 3 ? 0 : 3; return { s, ev: back ? 'wrong' : 'first', n }; } s.pos++; if (s.pos === 6) s.done = 1; return { s, ev: s.done ? 'done' : s.pos === 3 ? 'half' : 'right', n }; }
  return null;
}
