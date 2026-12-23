// Tie each pair of bollards. No rope crosses another and no plank stays bare.
// The rules alone: no drawing, no sound, no words.
export const complete = (st, path) => { const n = path.reduce((a, p) => a + (p?.length || 0), 0); return n === st.w * st.h && st.ends.every(([a, z], i) => { const p = path[i]; return p.length > 1 && (p[0] === a && p.at(-1) === z || p[0] === z && p.at(-1) === a); }); };
