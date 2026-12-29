// الفصل 6، كفّتان: لكل واحد أشياء عند الآخر، ولا يعبر شيء إلا إذا تساوت الكفّتان. الكفّة تسع اثنين، والوزن بقدر ما يعني الشيء. الدفتر لا يعبر: ينفتح.
export const THING = { book: { at: 'L', w: 8 }, watch: { at: 'L', w: 5, spot: ['w', 'desk'] }, cup: { at: 'L', w: 3, spot: ['k', 'jug'] }, letter: { at: 'F', w: 11, spot: ['k', 'table'] }, ring: { at: 'F', w: 4, spot: ['h', 'plant'] }, comb: { at: 'F', w: 1, spot: ['h', 'tea'] } }, CAP = 2, ALL = 5;
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, found: { book: 1 }, pan: { L: ['book'], F: [] }, gone: {}, seen: 0, done: 0 });
export const sum = (s, w) => s.pan[w].reduce((a, i) => a + THING[i].w, 0), gap = s => sum(s, 'F') - sum(s, 'L'), count = s => Object.keys(s.found).length - 1;
export function act(s0, w, id) {
  const s = structuredClone(s0), r = s.room[w]; if (r === 'h' && id === 'chest') return { s: { ...s, seen: 1 }, ev: 'scale' };
  const n = Object.keys(THING).find(k => { const t = THING[k]; return t.at === w && t.spot?.[0] === r && t.spot[1] === id && !s.found[k]; }); if (!n) return null; s.found[n] = 1; return { s, ev: 'find', n };
}
/** يضع الشيء في كفّته أو يرفعه عنها. إن تساوتا عبر ما فيهما */
export function toggle(s0, n) {
  const s = structuredClone(s0), w = THING[n].at, P = s.pan[w]; if (!s.found[n] || s.gone[n]) return null; if (P.includes(n)) P.splice(P.indexOf(n), 1); else { if (P.length >= CAP) return { why: 'cap' }; P.push(n); }
  const even = s.pan.L.length && s.pan.F.length && !gap(s); if (!even) return { s }; return { s, even: 1, cross: [...s.pan.L, ...s.pan.F] };
}
export function cross(s0) { const s = structuredClone(s0), all = [...s.pan.L, ...s.pan.F]; for (const n of all) s.gone[n] = 1; s.pan = { L: [], F: [] }; s.done = +Object.keys(THING).every(n => s.gone[n]); return s; }
