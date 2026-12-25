// موعد عند الشق: قواعد الفصول الجديدة. song وtime وhome على أساس المشي بهما معًا، وletters النقاط، وdark العتمة. الصيغة نفسها التي في rules.mjs
const W = 7, H = 5, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
/** النقاط: أقل تبديلات، وكل تبديل مفيد يضع علامة واحدة على الأقل في مكانها */
function swaps(goal, s) {
  let best = null; const go = (a, path) => { const i = a.findIndex((v, k) => v !== goal[k]); if (i < 0) { best = path; return; } const left = a.filter((v, k) => v !== goal[k]).length; if (best && path.length + Math.ceil(left / 2) >= best.length) return; const js = a.map((v, j) => j).filter(j => j !== i && a[j] === goal[i] && a[j] !== goal[j]).sort((x, y) => (goal[x] === a[i] ? 0 : 1) - (goal[y] === a[i] ? 0 : 1)); for (const j of js) { const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; go(b, [...path, i < j ? [i, j] : [j, i]]); if (goal[j] === a[i]) break; } }; go(s, []); return best;
}
/** العتمة: يمشي حتى يلمس جدارًا أو يبلغ موضع الآخر أو العتبة. فراغ إن كان في طريقه زجاج أو لم يتحرك */
export function feel(st, s, r, d) { let c = s.w[r]; const way = [c]; for (;;) { const x = c % W + DX[d], y = (c / W | 0) + DY[d], t = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || st.walls[r].includes(t)) return { way, bump: x < 0 || y < 0 || x >= W || y >= H ? -1 : t }; if (t === s.w[1 - r] && t !== st.rift) return { way, bump: -2 }; if (st.glass[r].includes(t)) return { way: [...way, t], glass: t }; way.push(c = t); if (c === st.rift) return { way, bump: -3 }; } }
/** قاعدة الوقوف (st.stop): الشيء يُؤخذ بلمسة بعد الوقوف عليه، لا عند المرور فوقه، واللمسة لا تُحسب. لذلك يأخذه الإثبات في آخر السحبة. والفوز بالوقوف على الشق */
export const settle = (st, s) => st.stop ? { ...s, k: take(st, s.w, s.k), z: 1 } : s;
/** المشي بهما معًا، وهو أساس الفصل الأول: السحبة [الاتجاه، الخطوات] تحرّك الاثنين */
const walker = step => ({ step, same: (a, b) => a.w[0] === b.w[0] && a.w[1] === b.w[1], apply: (st, s, [d, n]) => { for (; n--;) s = step(st, s, d) || s; return settle(st, s); }, moves: (st, s) => [0, 1, 2, 3].flatMap(d => { const o = []; let a = s; for (let n = 1; n < 9; n++) { const b = step(st, a, d); if (b.w[0] === a.w[0] && b.w[1] === a.w[1]) break; o.push({ m: [d, n], s: settle(st, b) }); a = b; } return o; }) });
const next = (c, d) => { const x = c % W + DX[d], y = (c / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
/** اللحن: ما تعزفه الخطوة، [الصاحب، النغمة] لكل من تحرك إلى بلاطة نغمة */
export const played = (st, a, b) => [0, 1].flatMap(r => a.w[r] !== b.w[r] && st.tiles[r][b.w[r]] !== undefined ? [[r, st.tiles[r][b.w[r]]]] : []);
/** الساعة: هل باب عالم r مفتوح؟ يفتحه عقرب الآخر */
export const ajar = (st, s, r) => st.when[r].includes(s.t[1 - r]);
/** الغرفة: خانات قطعة الأثاث، وهل عادت كلها إلا الصندوق فانفتح الباب */
export const span = (st, i, c) => st.size[i] > 1 ? [c, c + 1] : [c];
export const unlocked = (st, s) => s.b.every((c, i) => i === st.box || c === st.goal[i]);
/** الاكتشافات: بتات k. 1 و2 الذكريتان الظاهرتان mem، و4 و8 الشيئان المخفيان hide. ما يجده واحد يكشف المخفي في غرفة الآخر، ولا يُؤخذ المخفي قبل كشفه */
export const take = (st, w, k) => { for (const r of [0, 1]) if (w[r] === st.mem[r]) k |= 1 << r; if (st.hide) for (const r of [0, 1]) if (w[r] === st.hide[r] && k >> 1 - r & 1) k |= 4 << r; return k; };
export const full = st => st.hide ? 15 : 3;
export const NEW = {
  letters: { fresh: st => st.at.slice(), apply: (st, s, [i, j]) => { const z = s.slice(); [z[i], z[j]] = [z[j], z[i]]; return z; }, moves: (st, s) => s.flatMap((a, i) => s.flatMap((b, j) => j > i && a !== b ? [{ m: [i, j], s: NEW.letters.apply(st, s, [i, j]) }] : [])), won: (st, s) => s.every((v, i) => v === st.goal[i]), key: s => s.join(''), hint: (st, s) => swaps(st.goal, s)[0], least: (st, s) => swaps(st.goal, s).length },
  dark: { fresh: st => ({ w: st.at.slice(), k: 0 }), apply: (st, s, [r, d]) => { const f = feel(st, s, r, d), w = s.w.slice(); w[r] = f.way[f.way.length - 1]; return { w, k: f.way.includes(st.mem[r]) ? s.k | 1 << r : s.k }; }, moves: (st, s) => [0, 1].flatMap(r => s.w[r] === st.rift && s.k >> r & 1 ? [] : [0, 1, 2, 3].flatMap(d => { const f = feel(st, s, r, d); return f.glass !== undefined || f.way.length < 2 ? [] : [{ m: [r, d], s: NEW.dark.apply(st, s, [r, d]) }]; })), won: (st, s) => s.k === 3 && s.w[0] === st.rift && s.w[1] === st.rift, key: s => s.w.join() + '|' + s.k },
  song: { ...walker((st, s, d) => {
    const w = s.w.map((c, r) => { const t = next(c, d); return t < 0 || st.walls[r].includes(t) ? c : t; }), z = { w, b: [], k: 3, n: s.n }, hit = played(st, s, z), is = n => hit.length === 1 && st.song[n]?.[0] === hit[0][0] && st.song[n][1] === hit[0][1]; if (hit.length) z.n = is(s.n) ? s.n + 1 : is(0) ? 1 : 0; return z;
  }), fresh: st => ({ w: st.at.slice(), b: [], k: 3, n: 0 }), won: (st, s) => s.n === st.song.length, key: s => s.w.join() + '|' + s.n },
  time: { ...walker((st, s, d) => {
    const w = s.w.map((c, r) => { const t = next(c, d); return t < 0 || st.walls[r].includes(t) || t === st.gate[r] && !ajar(st, s, r) ? c : t; }); return { w, b: [], k: st.stop ? s.k : take(st, w, s.k), t: s.t.map((v, r) => w[r] === s.w[r] ? v : (v + 1) % 6) };
  }), fresh: st => ({ w: st.at.slice(), b: [], k: 0, t: [0, 0] }), won: (st, s) => (!st.stop || !!s.z) && s.k === full(st) && s.w[0] === st.rift && s.w[1] === st.rift && (s.t[0] - s.t[1] + 6) % 6 === 1, key: s => s.w.join() + '|' + s.t.join() + '|' + s.k },
  home: { ...walker((st, s, d) => {
    const t = s.w.map(c => next(c, d)), ok = t.map((c, r) => c >= 0 && !st.walls[r].includes(c) && c !== st.gate), hit = t.map((c, r) => ok[r] ? s.b.findIndex((p, i) => span(st, i, p).includes(c)) : -1), b = s.b.slice(), open = unlocked(st, s);
    for (const r of [0, 1]) { const i = hit[r]; if (i < 0 || b[i] !== s.b[i]) continue; const from = span(st, i, s.b[i]), to = from.map(c => next(c, d)), free = (st.size[i] < 2 || hit[1 - r] === i) && to.every(c => c >= 0 && !st.walls[0].includes(c) && !st.walls[1].includes(c) && !s.w.includes(c) && (c !== st.gate || i === st.box && open) && b.every((p, j) => j === i || !span(st, j, p).includes(c))); if (free) b[i] = next(s.b[i], d); }
    const w = s.w.map((c, r) => ok[r] && !b.some((p, i) => span(st, i, p).includes(t[r])) ? t[r] : c); return { w, b, k: 3 };
  }), fresh: st => ({ w: st.at.slice(), b: st.pieces.slice(), k: 3 }), won: (st, s) => s.b.every((c, i) => c === st.goal[i]), key: s => s.w.join() + '|' + s.b.join() }
};
