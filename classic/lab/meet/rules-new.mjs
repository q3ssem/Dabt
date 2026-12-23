// موعد عند الشق: قواعد الألعاب الخمس الجديدة: tape الشريط، letters النقاط، clocks الساعتان، dark العتمة، room الغرفة. الصيغة نفسها التي في rules.mjs
const mod = (a, n) => (a % n + n) % n, W = 7, H = 5, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const BEATS = 12;
/** نغمات كل نبضة: [من أشرطة ليان، من أشرطة فادي]. الأشرطة 0 إلى 2 لليان و3 إلى 5 لفادي، وown صاحب كل نبضة */
export const load = (st, s) => { const o = Array.from({ length: BEATS }, () => [0, 0]); st.notes.forEach((t, i) => t.forEach(n => o[mod(n + s[i], BEATS)][i / 3 | 0]++)); return o; };
export const clean = (st, l, b) => l[b][st.own[b]] === 1 && !l[b][1 - st.own[b]];
const slide = (st, s, [i, k]) => { const z = s.slice(); z[i] = mod(z[i] + k, BEATS); for (const j of st.link[i]) z[j] = mod(z[j] - k, BEATS); return z; };
/** النقاط: أقل تبديلات، وكل تبديل مفيد يضع علامة واحدة على الأقل في مكانها */
function swaps(goal, s) {
  let best = null; const go = (a, path) => { const i = a.findIndex((v, k) => v !== goal[k]); if (i < 0) { best = path; return; } const left = a.filter((v, k) => v !== goal[k]).length; if (best && path.length + Math.ceil(left / 2) >= best.length) return; const js = a.map((v, j) => j).filter(j => j !== i && a[j] === goal[i] && a[j] !== goal[j]).sort((x, y) => (goal[x] === a[i] ? 0 : 1) - (goal[y] === a[i] ? 0 : 1)); for (const j of js) { const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; go(b, [...path, i < j ? [i, j] : [j, i]]); if (goal[j] === a[i]) break; } }; go(s, []); return best;
}
/** سلسلة العقارب: ساعات ليان، دقائق ليان، دقائق فادي، ساعات فادي. كل عقرب يدير جاره بالعكس حتى المسمار */
function wind(s, i, n) { const h = s.h.slice(); h[i] = mod(h[i] + n, 12); for (const e of [-1, 1]) for (let j = i + e, z = -n; j >= 0 && j < 4 && j !== s.p; j += e, z = -z) h[j] = mod(h[j] + z, 12); return { h, p: s.p }; }
/** العتمة: يمشي حتى يلمس جدارًا أو يبلغ موضع الآخر أو العتبة. فراغ إن كان في طريقه زجاج أو لم يتحرك */
export function feel(st, s, r, d) { let c = s.w[r]; const way = [c]; for (;;) { const x = c % W + DX[d], y = (c / W | 0) + DY[d], t = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || st.walls[r].includes(t)) return { way, bump: x < 0 || y < 0 || x >= W || y >= H ? -1 : t }; if (t === s.w[1 - r] && t !== st.rift) return { way, bump: -2 }; if (st.glass[r].includes(t)) return { way: [...way, t], glass: t }; way.push(c = t); if (c === st.rift) return { way, bump: -3 }; } }
// الغرفة 5×5. الباب في الجدار العلوي، وإذا فُتح شغل خانة leaf
export const RW = 5;
const cells = (p, c) => { const o = []; for (let y = 0; y < p[1]; y++) for (let x = 0; x < p[0]; x++) o.push(c + y * RW + x); return o; };
export const taken = (st, s, skip) => { const o = new Set(st.fix); if (s.door) o.add(st.leaf); st.size.forEach((p, i) => { if (i !== skip) for (const c of cells(p, s.at[i])) o.add(c); }); return o; };
const shove = (st, s, i, d, busy) => { const c = s.at[i], x = c % RW + DX[d], y = (c / RW | 0) + DY[d], [w, h] = st.size[i]; if (x < 0 || y < 0 || x + w > RW || y + h > RW) return null; const t = y * RW + x; return cells([w, h], t).some(q => busy.has(q)) ? null : { at: s.at.map((v, j) => j === i ? t : v), door: s.door }; };
export const swing = (st, s) => s.door ? (s.at[st.box] === st.goal[st.box] ? null : { at: s.at, door: 0 }) : taken(st, s).has(st.leaf) ? null : { at: s.at, door: 1 };
/** الأثاث المتطابق مقاسه يحل بعضه محل بعض، إلا الصندوق */
const kinds = (st, at) => at.map((c, i) => (i === st.box ? 'b' : st.size[i].join('')) + '.' + c).sort().join();
export const NEW = {
  tape: { fresh: st => st.at.slice(), apply: slide, moves: (st, s) => st.link.flatMap((_, i) => i ? Array.from({ length: BEATS - 1 }, (_, k) => ({ m: [i, k + 1], s: slide(st, s, [i, k + 1]) })) : []), won: (st, s) => { const l = load(st, s); return l.every((_, b) => clean(st, l, b)); }, key: s => s.join(), hint(st, s) { for (const i of st.order) { const k = mod(st.goal[i] - s[i], BEATS); if (k) return [i, k > 6 ? k - 12 : k]; } return null; } },
  letters: { fresh: st => st.at.slice(), apply: (st, s, [i, j]) => { const z = s.slice(); [z[i], z[j]] = [z[j], z[i]]; return z; }, moves: (st, s) => s.flatMap((a, i) => s.flatMap((b, j) => j > i && a !== b ? [{ m: [i, j], s: NEW.letters.apply(st, s, [i, j]) }] : [])), won: (st, s) => s.every((v, i) => v === st.goal[i]), key: s => s.join(''), hint: (st, s) => swaps(st.goal, s)[0], least: (st, s) => swaps(st.goal, s).length },
  clocks: { fresh: st => ({ h: st.at.slice(), p: -1 }), apply: (st, s, [i, n]) => n ? wind(s, i, n) : { h: s.h, p: s.p === i ? -1 : i }, moves: (st, s) => [0, 1, 2, 3].flatMap(i => [...(st.nails[i].includes(s.h[i]) ? [{ m: [i, 0], s: { h: s.h, p: s.p === i ? -1 : i } }] : []), ...(s.p === i ? [] : [1, 2, 3, 4, 5, 6, -1, -2, -3, -4, -5].map(n => ({ m: [i, n], s: wind(s, i, n) })))]), won: (st, s) => s.h.every((v, i) => v === st.goal[i]), key: s => s.h.join() + '|' + s.p },
  dark: { fresh: st => ({ w: st.at.slice(), k: 0 }), apply: (st, s, [r, d]) => { const f = feel(st, s, r, d), w = s.w.slice(); w[r] = f.way[f.way.length - 1]; return { w, k: f.way.includes(st.mem[r]) ? s.k | 1 << r : s.k }; }, moves: (st, s) => [0, 1].flatMap(r => s.w[r] === st.rift && s.k >> r & 1 ? [] : [0, 1, 2, 3].flatMap(d => { const f = feel(st, s, r, d); return f.glass !== undefined || f.way.length < 2 ? [] : [{ m: [r, d], s: NEW.dark.apply(st, s, [r, d]) }]; })), won: (st, s) => s.k === 3 && s.w[0] === st.rift && s.w[1] === st.rift, key: s => s.w.join() + '|' + s.k },
  room: { fresh: st => ({ at: st.at.slice(), door: 0 }), apply: (st, s, [i, d, n]) => { if (i < 0) return swing(st, s) || s; const busy = taken(st, s, i); for (; n--;) s = shove(st, s, i, d, busy) || s; return s; }, moves: (st, s) => { const o = [], z = swing(st, s); if (z) o.push({ m: [-1, 0, 0], s: z }); st.size.forEach((_, i) => { const busy = taken(st, s, i); for (let d = 0; d < 4; d++) { let a = s; for (let n = 1; n < RW; n++) { a = shove(st, a, i, d, busy); if (!a) break; o.push({ m: [i, d, n], s: a }); } } }); return o; }, won: (st, s) => !!s.door && kinds(st, s.at) === kinds(st, st.goal), key: null }
};
// القطع 3 و5 متطابقة المقاس، وكذلك 6 و7
NEW.room.key = s => { const a = s.at.slice(); for (const [i, j] of [[3, 5], [6, 7]]) if (a[i] > a[j]) [a[i], a[j]] = [a[j], a[i]]; return a.join() + '|' + s.door; };
