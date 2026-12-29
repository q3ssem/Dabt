// Two waters in one net of channels. A plank shuts a channel; a stone channel takes none. A house stands in a yard and drinks at some of its corners.
// st: { w, h, ways: [a, b], stone: ways that stay open, a: the red spring, b: the blue one, houses: [yard, colour 0|1, corners, need], par: planks }
const nets = new WeakMap();
const net = st => { let n = nets.get(st); if (!n) { n = Array.from({ length: st.w * st.h }, () => []); st.ways.forEach(([a, b], i) => { n[a].push([b, i]); n[b].push([a, i]); }); nets.set(st, n); } return n; };
export function reach(st, s, from) { const d = Array(st.w * st.h).fill(-1), q = [from], N = net(st); d[from] = 0; for (const p of q) for (const [t, i] of N[p]) if (d[t] < 0 && !s.includes(i)) { d[t] = d[p] + 1; q.push(t); } return d; }
/** how many of its corners bring a house its own water */
export const drinks = (h, A, B) => h[2].filter(p => (h[1] ? B : A)[p] >= 0).length;
export const mixed = (st, s) => reach(st, s, st.a)[st.b] >= 0;
export const free = (st, i) => !st.stone.includes(i);
export const fresh = () => [];
export const apply = (st, s, i) => (s.includes(i) ? s.filter(x => x !== i) : [...s, i].sort((a, b) => a - b));
export const moves = (st, s) => st.ways.map((_, i) => i).filter(i => free(st, i) && (s.includes(i) || s.length < st.par)).map(i => ({ m: i, s: apply(st, s, i) }));
export const won = (st, s) => { if (s.length > st.par) return false; const A = reach(st, s, st.a), B = reach(st, s, st.b); return A[st.b] < 0 && st.houses.every(h => drinks(h, A, B) >= h[3]); };
export const key = s => s.join();
export const hint = (st, s) => { const bad = s.find(i => !st.sol.includes(i)); return bad !== undefined ? { bad } : { next: st.sol.find(i => !s.includes(i)) }; };
