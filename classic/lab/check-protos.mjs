// إثبات نموذجي الأسطوانة والثريا: كل حل قانوني، ولا حل أقصر منه (بحث كامل بالقواعد نفسها). الثريا: توزيع واحد فقط.
let bad = 0; for (const g of ['drum', 'chandelier']) {
  const R = await import(`./${g}/rules.mjs`), { STAGES } = await import(`./${g}/stages.mjs`); STAGES.forEach((st, i) => {
    let s = R.fresh(st); for (const m of st.sol) s = s && R.apply(st, s, m); let ok = !!s && R.won(st, s) && st.sol.length === st.par, d = null, seen = 0;
    if (g === 'chandelier') { const u = new Set(), at = Array(st.hooks).fill(-1), used = st.w.map(() => false); const go = h => { if (h === st.hooks) { if (R.won(st, at)) u.add(at.map(c => st.w[c]).join()); return; } const tried = new Set(); st.w.forEach((w, c) => { if (used[c] || tried.has(w)) return; tried.add(w); used[c] = true; at[h] = c; go(h + 1); used[c] = false; }); at[h] = -1; }; go(0); seen = u.size; d = seen === 1 ? st.par : -1; }
    else { const D = new Map([[R.key(R.fresh(st)), 0]]), q = [R.fresh(st)]; for (const a of q) { const e = D.get(R.key(a)); if (R.won(st, a)) { d = e; break; } for (const n of R.moves(st, a)) { const k = R.key(n.s); if (!D.has(k)) { D.set(k, e + 1); q.push(n.s); } } } seen = D.size; }
    if (!ok || d !== st.par) { bad++; console.log('خطأ', g, i + 1, d); } else console.log(g, i + 1, 'أقصر حل', d, g === 'chandelier' ? 'توزيع واحد' : 'أوضاع ' + seen); }); } process.exit(bad ? 1 : 0);
