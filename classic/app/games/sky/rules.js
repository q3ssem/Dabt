// Suns and moons. Equal numbers in every line, never three alike in a row, plus brass links.
// The rules alone: no drawing, no sound, no words.
export const W = 6, H = 10, N = 60;
export const LINES = [...Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => y * W + x)), ...Array.from({ length: W }, (_, x) => Array.from({ length: H }, (_, y) => y * W + x))];
export function clash(st, m) {
  const bad = new Set(); for (const l of LINES) { for (let i = 0; i < l.length - 2; i++) { const a = m[l[i]]; if (a !== null && a === m[l[i + 1]] && a === m[l[i + 2]]) [0, 1, 2].forEach(k => bad.add(l[i + k])); } for (const v of [0, 1]) { const c = l.filter(p => m[p] === v); if (c.length > l.length / 2) c.forEach(p => bad.add(p)); } }
  for (const [a, b, k] of st.lk) if (m[a] !== null && m[b] !== null && (m[a] === m[b]) !== !!k) { bad.add(a); bad.add(b); } return bad;
}
export function spread(st, m) { // follow the plain rules to the end; false on contradiction
  for (let go = true; go;) { go = false; const put = (p, v) => { if (m[p] === null) { m[p] = v; go = true; } };
    for (const l of LINES) { for (let i = 0; i < l.length - 2; i++) { const t = [l[i], l[i + 1], l[i + 2]], e = t.filter(p => m[p] === null), f = t.filter(p => m[p] !== null); if (e.length === 1 && m[f[0]] === m[f[1]]) put(e[0], 1 - m[f[0]]); } for (const v of [0, 1]) if (l.filter(p => m[p] === v).length === l.length / 2) l.forEach(p => put(p, 1 - v)); }
    for (const [a, b, k] of st.lk) { if (m[a] !== null) put(b, k ? m[a] : 1 - m[a]); if (m[b] !== null) put(a, k ? m[b] : 1 - m[b]); } if (clash(st, m).size) return false; } return true;
}
