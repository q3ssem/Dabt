// Corner stamps on squares of paper. Every square asks for one print or for two, no more and no less.
// st: { w, h, ask: 0 no paper | 1 | 2, n: stamps }. A print is place * 4 + turn: the turn tells which corner of the two by two is empty.
export const cells = (st, m) => { const p = m >> 2, o = m & 3; return [p, p + 1, p + st.w, p + st.w + 1].filter((_, i) => i !== o); };
export const fits = (st, m) => { const p = m >> 2; return p % st.w < st.w - 1 && p < st.w * (st.h - 1); };
export const inked = (st, s) => { const t = Array(st.w * st.h).fill(0); for (const m of s) for (const c of cells(st, m)) t[c]++; return t; };
/** what stops a print: off the paper, a square that has enough, or no stamps left */
export const why = (st, s, m) => { if (!fits(st, m)) return 'off'; const t = inked(st, s); for (const c of cells(st, m)) { if (!st.ask[c]) return 'off'; if (t[c] >= st.ask[c]) return 'full'; } return s.length >= st.par ? 'none' : ''; };
export const fresh = () => [];
/** m: a print, or -1 - i to lift the i-th one */
export const apply = (st, s, m) => (m < 0 ? s.filter((_, i) => i !== -1 - m) : [...s, m]);
export const moves = (st, s) => Array.from({ length: st.w * st.h * 4 }, (_, m) => m).filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => inked(st, s).every((v, i) => v === st.ask[i]);
export const key = s => [...s].sort((a, b) => a - b).join();
export const hint = (st, s) => { const left = [...st.sol]; for (let i = 0; i < s.length; i++) { const k = left.indexOf(s[i]); if (k < 0) return { bad: i }; left.splice(k, 1); } return { next: left[0] }; };
