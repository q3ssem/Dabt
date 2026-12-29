// الخاتمة: قواعد مشاهدها الستة. بيت واحد 7×9 وفيه ليان (0) وفادي (1).
// النقلة [من، الاتجاه، الخطوات]. من: 0 ليان، 1 فادي، 2 الاثنان. الاتجاهات: 0 فوق، 1 يمين، 2 تحت، 3 يسار
// في كل حالة: g نوع المشهد، w الموضعان، k بتات ما تمّ
import { W, H, A, DX, DY, go, near } from '../before/rules.mjs';
export { W, H, A, DX, DY, go, near };
const X = c => c % W, Y = c => c / W | 0, wide = (a, b) => Math.max(Math.abs(X(a) - X(b)), Math.abs(Y(a) - Y(b))), no = why => ({ why }), one = [0, 1].flatMap(r => [0, 1, 2, 3].map(d => [r, d])), both = [0, 1, 2, 3].map(d => [2, d]);
export const full = st => (1 << (st.kind === 'pair' ? st.at2.length / 2 : st.items.length)) - 1;
const take = (st, w, k) => { st.items.forEach(([r, c], i) => { if (w[r] === c) k |= 1 << i; }); return k; };
/** ما يشغله الجهاز: [يد ليان، القلب، يد فادي، ثم القطع الباقية] */
export const body = (st, c, m) => [c - 1, c, c + 1, ...st.parts.map(([x, y], i) => m >> i & 1 ? c + x + y * W : -1)];
export const K = {
  // 19. لكل شيء اثنان: p مواضع النسخ [دافئة، باردة، دافئة، باردة]. ليان تدفع الدافئ وفادي البارد، والنسختان إذا التقتا صارتا واحدة. place مكان الواحدة إن وُجد، ويدفعها أي منهما
  pair: { fresh: st => ({ g: 'pair', w: st.at.slice(), p: st.at2.slice(), k: 0, n: 0 }), key: s => s.w.join() + '|' + s.p.join(), acts: () => one, count: (st, s) => s.n, won: (st, s) => s.k === full(st),
    step(st, s, [r, d]) {
      const t = go(s.w[r], d); if (t < 0 || st.walls.includes(t)) return no('wall'); if (t === s.w[1 - r]) return no('wall'); const w = s.w.slice(); w[r] = t; const i = s.p.indexOf(t); if (i < 0) return { ...s, w };
      const j = i >> 1, one = s.p[j * 2] === s.p[j * 2 + 1], q = one ? -1 : j * 2 + r; if (one && s.k >> j & 1) return no('wall'); if (!one && s.p[q] !== t) return no('other');
      const u = go(t, d); if (u < 0 || st.walls.includes(u) || u === s.w[1 - r]) return no('wall'); const h = s.p.indexOf(u); if (h >= 0 && (one || h >> 1 !== j)) return no('wall');
      const p = s.p.slice(); if (one) p[j * 2] = p[j * 2 + 1] = u; else p[q] = u; let k = s.k; const now = p[j * 2] === p[j * 2 + 1]; if (now && (!st.place || st.place[j] === u)) { k |= 1 << j; if (!st.place) p[j * 2] = p[j * 2 + 1] = -9 - j; } return { ...s, w, p, k, n: s.n + 1 };
    } },
  // 20أ. الجهاز: يحملانه معًا وقلبه بينهما. القطعة التي تصل فوق رف فارغ تبقى عليه، والرف الممتلئ جدار. m القطع الباقية، f الرفوف الممتلئة
  strip: { fresh: st => ({ g: 'strip', w: [st.at - 1, st.at + 1], c: st.at, m: (1 << st.parts.length) - 1, f: 0, k: 0 }), key: s => s.c + '|' + s.m + '|' + s.f + '|' + s.k, acts: () => both, won: (st, s) => !s.m && s.c === st.goal && s.k === full(st),
    step(st, s, [, d]) {
      const B = body(st, s.c, s.m); let m = s.m, f = s.f; for (const [i, c] of B.entries()) { if (c < 0) continue; const t = go(c, d); if (t < 0 || st.walls.includes(t)) return no('wall'); const h = st.shelf.indexOf(t); if (h < 0) continue; if (s.f >> h & 1) return no('wall'); if (i < 3) return no('shelf'); f |= 1 << h; m &= ~(1 << i - 3); }
      const c = go(s.c, d), w = [c - 1, c + 1]; return { ...s, c, w, m, f, k: take(st, w, s.k) };
    } },
  // 20ب. الشريط: يمدّ كل منهما طرفه خلفه، ولا يعبر الشريط نفسه. ليان تأخذ النغمات من أولها وفادي من آخرها، ثم يلتقي الطرفان. الرجوع يلفّ الشريط
  tape: { fresh: st => ({ g: 'tape', w: st.at.slice(), t: st.at.map(c => [c]), k: 0 }), key: s => s.t.map(q => q.join()).join('|'), acts: () => one, count: (st, s) => s.t[0].length + s.t[1].length - 2, won: (st, s) => near(...s.w) && st.notes.every(c => s.t[0].includes(c) || s.t[1].includes(c)),
    step(st, s, [r, d]) {
      const c = go(s.w[r], d), q = s.t[r]; if (c < 0 || st.walls.includes(c)) return no('wall'); const t = s.t.slice(), w = s.w.slice(); w[r] = c; if (q.length > 1 && q[q.length - 2] === c) t[r] = q.slice(0, -1); else { if (s.t[0].includes(c) || s.t[1].includes(c)) return no('cross'); const i = st.notes.indexOf(c); if (i >= 0) { const n = q.filter(x => st.notes.includes(x)).length; if (i !== (r ? st.notes.length - 1 - n : n)) return no('note'); } t[r] = [...q, c]; }
      return { ...s, w, t, k: st.items.reduce((k, [r, c], i) => t[r].includes(c) ? k | 1 << i : k, 0) };
    } },
  // 21أ. المطر: المظلّة مع ليان، وفادي لا يقف إلا تحت شرفة (low) أو بجانبها ولو مائلًا. وليان لا تدخل البرك (wet)
  dry: { fresh: st => ({ g: 'dry', w: st.at.slice(), k: 0 }), key: s => s.w.join() + '|' + s.k, acts: () => one, won: (st, s) => s.k === full(st) && s.w[0] === st.goal[0] && s.w[1] === st.goal[1],
    step(st, s, [r, d]) { const c = go(s.w[r], d); if (c < 0 || st.walls.includes(c) || c === s.w[1 - r]) return no('wall'); if (!r && st.wet.includes(c)) return no('wet'); const w = s.w.slice(); w[r] = c; if (!st.low.includes(w[1]) && wide(...w) > 1) return no(r ? 'rain' : 'leave'); return { ...s, w, k: take(st, w, s.k) }; } },
  // 21ب. الموعد: خطوة فادي في البيت (الصفوف 4 إلى 8) خطوة ليان نفسها في الشارع (0 إلى 2)، وبينهما جدار وباب. يضع كل شيء في مكانه وتصل معه إلى الباب. items: [1، الخانة، الاسم، مكانه]
  home: { fresh: st => ({ g: 'home', w: st.at.slice(), it: st.items.map(() => 0), k: 0 }), key: s => s.w.join() + '|' + s.it.join(''), acts: () => both, won: (st, s) => s.k === full(st) && s.w[0] === 14 + st.door && s.w[1] === 28 + st.door,
    step(st, s, [, d]) {
      const w = s.w.map((c, r) => { const t = go(c, d); return t < 0 || st.walls.includes(t) || Y(t) === 3 ? c : t; }); if (w[0] === s.w[0] && w[1] === s.w[1]) return no('wall'); const it = s.it.slice(), c = w[1]; if (c !== s.w[1]) { const h = it.indexOf(1); if (h >= 0) { if (st.items[h][3] === c) it[h] = 2; } else { const i = st.items.findIndex((q, j) => !it[j] && q[1] === c); if (i >= 0) it[i] = 1; } }
      return { ...s, w, it, k: it.reduce((k, v, i) => v === 2 ? k | 1 << i : k, 0) };
    } }
};
export const step = (st, s, a) => K[st.kind].step(st, s, a), fresh = st => K[st.kind].fresh(st), key = s => K[s.g].key(s), won = (st, s) => K[st.kind].won(st, s), count = (st, s) => K[st.kind].count?.(st, s);
export const moves = (st, s) => K[st.kind].acts().flatMap(([t, d]) => { const o = []; let a = s; for (let n = 1; n < 9; n++) { const b = step(st, a, [t, d]); if (b.why) break; o.push({ m: [t, d, n], s: b }); a = b; } return o; });
export const apply = (st, s, [t, d, n]) => { for (; n--;) { const b = step(st, s, [t, d]); if (b.why) break; s = b; } return s; };

/* ---------- لكل شيء اثنان: بحث بالدفعات. المشي مجاني، فالحالة مواضع النسخ ومنطقة كل منهما ---------- */
const NB = Array.from({ length: A }, (_, c) => [0, 1, 2, 3].map(d => go(c, d))), Q = new Int8Array(A);
/** far(p) تقدير ما بقي: معه يُبحث الأقرب أولًا، فيصل سريعًا إلى حل جيد لا إلى أقصر حل */
export function pushes(st, s0, cap = 60000, visit, far) {
  const M = st.at2.length, B = new Uint8Array(A), solid = p => { B.fill(0); for (const c of st.walls) B[c] = 1; for (const c of p) if (c >= 0) B[c] = 1; };
  /** منطقة المشي من خانة: بتات في S، وتعيد أصغر خانة فيها، والحجم في n */
  let n = 0; const flood = (S, from) => { S.fill(0); if (B[from]) return -1; S[from] = 1; Q[0] = from; n = 1; let lo = from; for (let i = 0; i < n; i++) { const c = Q[i]; if (c < lo) lo = c; for (let d = 0; d < 4; d++) { const t = NB[c][d]; if (t >= 0 && !S[t] && !B[t]) { S[t] = 1; Q[n++] = t; } } } return lo; };
  const T = new Uint8Array(A), D = [new Uint8Array(A), new Uint8Array(A)], Z = [0, 0], done = full(st), key = (p, a, b) => { let k = a * 64 + b; for (const c of p) k = k * 75 + (c + 11); return k; };
  solid(s0.p); const S0 = { p: s0.p, k: s0.k, r: s0.w.map(c => flood(T, c)), from: null }, F = new Set([key(S0.p, ...S0.r)]), q = far ? [] : [S0], heap = [], put = o => { if (!far) return q.push(o); const f = o.g + far(o.p, o.k) * 2 | 0; (heap[f] ||= []).push(o); }; if (far) { S0.g = 0; put(S0); }
  for (let i = 0; far || i < q.length; i++) {
    const b0 = far && heap.find(h => h?.length); if (far && !b0) break; const a = far ? b0.pop() : q[i]; visit?.(a); if (a.k === done) { const path = []; for (let z = a; z.from; z = z.from) path.unshift(z.m); return { path, n: F.size }; } if (F.size > cap) return { cap: true };
    solid(a.p); for (const r of [0, 1]) { flood(D[r], a.r[r]); Z[r] = n; }
    for (const r of [0, 1]) for (let j = 0; j < M / 2; j++) { if (a.k >> j & 1) continue; const one = a.p[j * 2] === a.p[j * 2 + 1], c = a.p[j * 2 + (one ? 0 : r)]; for (let d = 0; d < 4; d++) {
      const e = NB[c][(d + 2) % 4], u = NB[c][d]; if (e < 0 || u < 0 || !D[r][e]) continue; const O = D[1 - r], left = Z[1 - r] - O[e] - O[u]; if (left < 1) continue; // لا مكان للآخر غير الطريق
      const twin = a.p[j * 2 + 1 - r]; if (B[u] && (one || u !== twin)) continue; const p = a.p.slice(); if (one) p[j * 2] = p[j * 2 + 1] = u; else p[j * 2 + r] = u; let k = a.k; if (p[j * 2] === p[j * 2 + 1] && (!st.place || st.place[j] === u)) { k |= 1 << j; if (!st.place) p[j * 2] = p[j * 2 + 1] = -9 - j; }
      const keep = B.slice(), OO = O.slice(); solid(p); const me = flood(T, c), seen = []; for (let x = 0; x < A; x++) if (OO[x] && x !== u && x !== e && !B[x]) { const z = flood(T, x); if (seen.includes(z)) continue; seen.push(z); const R = [0, 0]; R[r] = me; R[1 - r] = z; const h = key(p, ...R); if (!F.has(h)) { F.add(h); put({ p, k, r: R, from: a, m: [r, d, c], g: (a.g || 0) + 1, e: visit ? (a.e || 0) + 1 : 0 }); } } B.set(keep);
    } }
  } return { path: null, n: F.size };
}
/** نقلات سحب كاملة من مسار الدفعات: يمشي كل منهما إلى خلف ما يدفعه، ويتنحّى الآخر إن وقف في الطريق */
export function walkOut(st, path) {
  let s = fresh(st); const sol = [], put = (r, d) => { const b = step(st, s, [r, d]); if (b.why) return false; s = b; const l = sol[sol.length - 1]; if (l && l[0] === r && l[1] === d) l[2]++; else sol.push([r, d, 1]); return true; };
  const route = (r, to, avoid) => { const D = new Int16Array(A).fill(-1), q = [s.w[r]]; D[s.w[r]] = s.w[r]; for (let i = 0; i < q.length; i++) for (let d = 0; d < 4; d++) { const t = go(q[i], d); if (t >= 0 && D[t] < 0 && !st.walls.includes(t) && !s.p.includes(t) && !avoid.includes(t)) { D[t] = q[i]; q.push(t); } } const ok = typeof to === 'function' ? q.find(to) : to; if (ok === undefined || D[ok] < 0) return null; const o = []; for (let c = ok; c !== s.w[r]; c = D[c]) o.unshift([0, 1, 2, 3].find(d => go(D[c], d) === c)); return o; };
  let budget = 160; const run = (i) => { if (i === path.length) return true; if (budget-- < 0) return false; const [r, d, c] = path[i], e = go(c, (d + 2) % 4), u = go(c, d), save = s, len = JSON.stringify(sol), back = () => { s = save; sol.length = 0; sol.push(...JSON.parse(len)); };
    const spots = [null]; for (let x = 0; x < A; x++) if (route(1 - r, x, []) && x !== s.w[1 - r]) spots.push(x); const far = c => c === null ? 0 : Math.abs(X(c) - X(s.w[1 - r])) + Math.abs(Y(c) - Y(s.w[1 - r])); spots.sort((a, b) => far(a) - far(b));
    let tries = 0; for (const x of spots) { if (tries > 3 || budget < 0) break; if (x !== null) { const q = route(1 - r, x, [s.w[r]]); if (!q) continue; if (!q.every(d => put(1 - r, d))) { back(); continue; } } const q = s.w[1 - r] === e || s.w[1 - r] === u ? null : route(r, e, [s.w[1 - r]]); if (q && q.every(d => put(r, d)) && put(r, d)) { tries++; if (run(i + 1)) return true; } back(); } return false; };
  return run(0) ? sol : null;
}
/** التلميح: undefined يترك البحث للهيكل. push دفعة، وback لفّ الشريط */
export function hint(st, s) {
  if (st.kind === 'pair') { const q = pushes(st, s); return q.path?.length ? { push: q.path[0] } : null; }
  if (st.kind === 'tape') { let z = fresh(st); for (const m of st.sol) z = apply(st, z, m); for (const r of [0, 1]) { const a = s.t[r], b = z.t[r]; let i = 0; while (i < a.length && a[i] === b[i]) i++; if (i < a.length) return [r, [0, 1, 2, 3].find(d => go(a[a.length - 1], d) === a[a.length - 2]), 1]; } for (const r of [0, 1]) { const a = s.t[r], b = z.t[r]; if (a.length < b.length) return [r, [0, 1, 2, 3].find(d => go(a[a.length - 1], d) === b[a.length]), 1]; } return null; }
}
/** أقصر شريط: مسار واحد من طرف ليان يمرّ بالنغمات بترتيبها إلى طرف فادي بلا تقاطع. بحث بعمق متزايد */
export function shortest(st, max = 40, budget = 3e7) {
  const G = [...st.notes, st.at[1]], dist = G.map(g => { const D = new Int16Array(A).fill(999), q = [g]; D[g] = 0; for (let i = 0; i < q.length; i++) for (let d = 0; d < 4; d++) { const t = go(q[i], d); if (t >= 0 && D[t] === 999 && !st.walls.includes(t)) { D[t] = D[q[i]] + 1; q.push(t); } } return D; }), rest = G.map((_, i) => { let n = 0; for (let j = i; j < G.length - 1; j++) n += dist[j + 1][G[j]]; return n; }), on = new Uint8Array(A); let nodes = 0, sols = 0, best = null; const N = G.map(() => 0); const path = [st.at[0]]; on[st.at[0]] = 1; for (const w of st.walls) on[w] = 1;
  const dfs = (c, i, left) => { if (nodes++ > budget) return; if (c === G[i]) { i++; if (i === G.length) { if (!left) { sols++; best ||= path.slice(); } return; } } if (dist[i][c] + rest[i] > left) return; for (let d = 0; d < 4; d++) { const t = go(c, d); if (t < 0 || on[t]) continue; const j = G.indexOf(t); if (j >= 0 && j !== i) continue; on[t] = 1; path.push(t); dfs(t, i, left - 1); path.pop(); on[t] = 0; } };
  for (let L = dist[0][st.at[0]] + rest[0]; L <= max; L++) { dfs(st.at[0], 0, L); if (nodes > budget) return null; if (sols) return { path: best, len: L, sols, base: dist[0][st.at[0]] + rest[0], nodes }; } return null;
}
