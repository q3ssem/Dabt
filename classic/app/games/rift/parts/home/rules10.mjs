// الفصل 10، مكان الشيء: صالة واحدة في بيتين. الكرسي وطاولة الشاي والصندوق واحد فيهما. ما سقط في كل بيت يسدّ الطريق على صاحبه وحده، ويمنع القطع في البيتين.
// شبكة 7×8، والخانة رقم: ص*7+س. الصندوق خانتان. كل خطوة دفع أو جرّ، فلا يعلق شيء أبدًا
export const C = 7, R = 8, PIECE = ['tea', 'chair', 'chest'], DIR = { l: -1, r: 1, u: -7, d: 7 }, GOAL = { tea: 23, chair: 25, chest: 5 };
export const FIX = [3, 42, 43, 49, 50, 46, 47, 48, 53, 54, 55], START = { at: { tea: 2, chair: 20, chest: 16 }, L: [9, 8, 18], F: [4, 38] }, AT = { L: 19, F: 15 };
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, at: { ...START.at }, n: 0, done: 0 });
const cells = (p, c) => p === 'chest' ? [c, c + 1] : [c];
/** جار الخانة في اتجاه، أو -1 خارج الشبكة */
const nb = (c, d) => { const x = c % C, n = c + DIR[d]; return d === 'l' && !x || d === 'r' && x === C - 1 || n < 0 || n >= C * R ? -1 : n; }, NB = Array.from({ length: C * R }, (_, c) => Object.keys(DIR).map(d => nb(c, d)).filter(n => n >= 0));
export const wall = (at, w, but, st = START) => { const B = new Uint8Array(C * R); for (const c of FIX) B[c] = 1; for (const c of st[w]) B[c] = 1; for (const p of PIECE) if (p !== but) for (const c of cells(p, at[p])) B[c] = 1; return B; };
/** ما يبلغه ماشيًا. S[c]=1، وS.min أصغر خانة */
export const reach = (at, w, from, st = START) => { const B = wall(at, w, null, st), S = new Uint8Array(C * R); S.min = 99; if (B[from]) return S; const Q = [from]; S[from] = 1; while (Q.length) { const c = Q.pop(); if (c < S.min) S.min = c; for (const n of NB[c]) if (!B[n] && !S[n]) { S[n] = 1; Q.push(n); } } return S; };
const fits = (at, p, to, st) => to >= 0 && (p !== 'chest' || to % C < C - 1) && cells(p, to).every(c => c < C * R && !FIX.includes(c) && !st.L.includes(c) && !st.F.includes(c) && PIECE.every(q => q === p || !cells(q, at[q]).includes(c)));
/** أين يقف ليحرّك القطعة: دفعًا من خلفها أو جرًّا من أمامها. يعيد { stand, end, pull, to } */
export function grip(at, w, p, d, S, st = START) {
  const a = at[p], to = nb(a, d); if (!fits(at, p, to, st)) return null; const O = { l: 'r', r: 'l', u: 'd', d: 'u' }[d], big = p === 'chest', side = q => (big ? q === 'l' ? [nb(a, 'l')] : q === 'r' ? [nb(a + 1, 'r')] : [nb(a, q), nb(a + 1, q)] : [nb(a, q)]).filter(c => c >= 0);
  for (const c of side(O)) if (S[c]) return { stand: c, end: nb(c, d), pull: 0, to }; const B = wall(at, w, p, st), T = cells(p, to); for (const c of side(d)) { const e = nb(c, d); if (S[c] && e >= 0 && !B[e] && !T.includes(e)) return { stand: c, end: e, pull: 1, to }; } return null;
}
export const won = at => PIECE.every(p => at[p] === GOAL[p]);
export const move = (s0, p, to) => { const s = structuredClone(s0); s.at[p] = to; s.n++; s.done = +won(s.at); return s; };
const far = at => PIECE.reduce((n, p) => n + Math.abs(at[p] % C - GOAL[p] % C) + Math.abs((at[p] / C | 0) - (GOAL[p] / C | 0)), 0);
/** أقصر حل من هنا (A*): قائمة [من، القطعة، الاتجاه]. pos خانة كل شخص، وonly يقصرها على شخص واحد */
export function solve(at0, pos, only = 'LF', st = START, max = 60000) {
  const B = [], add = (f, q) => (B[f] ||= []).push(q), seen = new Set(); add(far(at0), [at0, pos.L, pos.F, null, null, 0]); let n = 0;
  for (let f = 0; f < 90; f++) for (let i = 0; B[f] && i < B[f].length; i++) { const q = B[f][i], [at, l, m, , , g0] = q, A = { L: reach(at, 'L', l, st), F: reach(at, 'F', m, st) }, key = ((((at.tea * 56 + at.chair) * 56 + at.chest) * 100 + A.L.min) * 100) + A.F.min; if (seen.has(key)) continue; seen.add(key); if (++n > max) return null; if (won(at)) { const L = []; for (let j = q; j[3]; j = j[4]) L.unshift(j[3]); return L; }
    for (const w of only) for (const p of PIECE) for (const d in DIR) { const g = grip(at, w, p, d, A[w], st); if (!g || cells(p, g.to).includes(w === 'L' ? m : l)) continue; const nx = { ...at, [p]: g.to }; add(g0 + 1 + far(nx), [nx, w === 'L' ? g.end : l, w === 'F' ? g.end : m, [w, p, d], q, g0 + 1]); } } return null;
}
