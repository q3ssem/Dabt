// يعيد توزيع أثاث «موعد عند الشق» كغرف مفروشة: القطع الكبيرة على الجدران، والوسط للاكتشاف، ثم يثبت أقصر حل ببحث كامل.
// node gen/rooms.mjs <kind> <ثوان> <أقل> <أكثر>
import * as R from '../meet/rules.mjs';
const [, , kind, sec, lo, hi] = process.argv, LO = +lo, HI = +hi, end = Date.now() + sec * 1e3, rnd = n => Math.random() * n | 0, pick = a => a[rnd(a.length)], srt = a => [...a].sort((x, y) => x - y), shuf = a => { a = a.slice(); for (let i = a.length; i > 1;) { const j = rnd(i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dist = (a, b) => Math.abs(a % 7 - b % 7) + Math.abs((a / 7 | 0) - (b / 7 | 0)), ALL = [...Array(35).keys()], inner = c => c % 7 > 0 && c % 7 < 6 && c > 6 && c < 28;
/** غرفة: [قطع]. عريضة على جدار الظهر، وطويلة على الجنب، ومكتب بكرسيه، وقطعة صغيرة في زاوية، وقطعة وسطى أحيانًا */
export function room(n = 5 + rnd(3), mid = .55) {
  const on = new Set(), P = [], free = cs => cs.every(c => !on.has(c) && [c - 7, c + 7, c % 7 ? c - 1 : -1, c % 7 < 6 ? c + 1 : -1].every(q => !on.has(q))), add = cs => { if (!free(cs) || on.size + cs.length > n) return false; cs.forEach(c => on.add(c)); P.push(cs); return true; };
  const x = rnd(5); pick([() => add([x, x + 1, x + 2]), () => add([x, x + 1]), () => add([x, x + 1])])(); const e = pick([0, 6]); for (const s of [e, 6 - e]) if (rnd(4)) { const y = rnd(4); add([y * 7 + s, y * 7 + 7 + s]); }
  if (rnd(2)) { const y = rnd(6); add([y, y + 1]); } if (Math.random() < mid) add([pick(ALL.filter(inner))]);
  for (let t = 0; t < 12 && on.size < n; t++) add([pick([0, 6, 28, 34, 7, 13, 14, 20, 21, 27, 29, 33, 1, 5])]); return { w: srt(on), P };
}
const seek = (st, cap = 90000, top = HI) => { const s0 = R.fresh(st), F = new Map([[R.key(s0), null]]), q = [[s0, 0]]; for (let i = 0; i < q.length; i++) { if (i > cap) return null; const [a, n] = q[i], ka = R.key(a); if (R.won(st, a)) { const sol = [], ks = []; let k = ka, s = a; for (let f; (f = F.get(k)); k = f[0], s = f[2]) { sol.unshift(f[1]); ks.unshift(s.k); } return { sol, ks, n: F.size }; } if (n >= top) continue; for (const { m, s } of R.moves(st, a)) { const k = R.key(s); if (!F.has(k)) { F.set(k, [ka, m, a]); q.push([s, n + 1]); } } } return null; };
let best = -99, tried = 0; const show = (v, st, f, x = '') => { if (v > best) { best = v; console.log(v.toFixed(1), JSON.stringify({ ...st, par: f.sol.length, sol: f.sol }), x, f.n); } };
/** لحظات الاكتشاف الأربع متباعدة في الحل */
const moments = f => { const w = []; f.ks.forEach((k, i) => { if (k !== (i ? f.ks[i - 1] : 0)) w.push(i + 1); }); return w; };
while (Date.now() < end) {
  tried++; const A = room(), B = room(), walls = [A.w, B.w], open = walls.map(w => ALL.filter(c => !w.includes(c))), bag = open.map(shuf), get = (r, f = () => true) => { const i = bag[r].findIndex(f); return i < 0 ? -1 : bag[r].splice(i, 1)[0]; }, both = (f = () => true) => { const c = get(0, c => bag[1].includes(c) && f(c)); if (c >= 0) bag[1].splice(bag[1].indexOf(c), 1); return c; };
  const st = { kind, par: 0, walls }, mids = [A, B].reduce((t, z) => t + z.w.filter(inner).length, 0);
  if (kind === 'box' || kind === 'echo' || kind === 'time') {
    st.rift = both(inner); if (kind === 'box') { st.box = [both(inner)]; st.at = [both(), both()]; } if (kind === 'echo') { const p = both(); st.at = [p, p]; } if (kind === 'time') st.at = [get(0), get(1)];
    if (kind !== 'box') st.gate = [get(0), get(1)]; if (kind === 'echo') { const b = get(1), a = get(0); st.plate = [b, a]; } if (kind === 'time') st.when = [0, 1].map(() => { const v = rnd(6); return [v, (v + 1) % 6]; });
    st.mem = [0, 1].map(r => get(r, c => dist(c, st.at[r]) > 1)); st.hide = [0, 1].map(r => get(r, c => dist(c, st.at[r]) > 2 && dist(c, st.mem[r]) > 2 && dist(c, st.rift) > 1)); if ([st.rift, ...(st.box || []), ...st.at, ...(st.gate || []), ...(st.plate || []), ...st.mem, ...st.hide].includes(-1)) continue;
    const f = seek(st); if (!f || f.sol.length < LO) continue; const m = moments(f); if (m.length < 4) continue; let s = R.fresh(st), push = 0; const via = [0, 0]; for (const [d, n] of f.sol) for (let j = 0; j < n; j++) { const b = R.step(st, s, d) || s; if (st.box && b.b[0] !== s.b[0]) push++; if (st.gate) for (const r of [0, 1]) if (b.w[r] === st.gate[r] && s.w[r] !== b.w[r]) via[r] = 1; s = b; }
    if (st.box && (push < 2 || push > 7)) continue; if (st.gate && !(kind === 'echo' ? via[0] || via[1] : via[0] && via[1])) continue; if (kind === 'echo' && seek({ ...st, walls: st.walls.map((w, r) => [...w, st.gate[r]]), gate: [-5, -5] })) continue;
    show(20 - mids * 1.2 + Math.min(...m.map((w, i) => w - (m[i - 1] || 0))) * .8 + push * .3 + via[0] + via[1] - f.sol.reduce((a, q) => a + q[1], 0) * .08, st, f, 'لحظات ' + m);
  } else if (kind === 'song') {
    st.at = [get(0), get(1)]; st.tiles = [0, 1].map(r => Object.fromEntries([0, 1, 2, 3, 4].map(p => [get(r), p]))); st.song = Array.from({ length: 6 }, (_, i) => [i < 2 ? i : rnd(2), rnd(5)]); if (st.song.some((n, i) => i && n[0] === st.song[i - 1][0] && n[1] === st.song[i - 1][1]) || new Set(st.song.map(n => n[1])).size < 4 || [0, 1].some(r => st.song.filter(n => n[0] === r).length < 2)) continue;
    const f = seek(st); if (!f || f.sol.length < LO) continue; show(f.sol.length - mids * 1.2 + new Set(st.song.map(n => n.join())).size * .3, st, f);
  } else if (kind === 'dark') {
    st.rift = both(inner); st.at = [both(), both()]; st.mem = [both(), both()]; st.glass = [0, 1].map(r => srt([get(r), get(r), ...(rnd(2) ? [get(r)] : [])])); const f = seek(st, 9e4); if (!f || f.sol.length < LO) continue; let use = 0, turns = 0, l = -1, z = R.fresh(st); const { feel } = await import('../meet/rules-new.mjs'); for (const m of f.sol) { if (feel(st, z, ...m).bump === -2) use++; if (m[0] !== l) turns++; l = m[0]; z = R.apply(st, z, m); } if (use < 3) continue; show(turns * .6 + use * 1.5 - mids * 1.2, st, f, 'سند ' + use);
  } else if (kind === 'home') {
    const gate = 1 + rnd(5), F = new Set(ALL.filter(c => c !== gate && c !== gate + 7 && !A.w.includes(c) && !B.w.includes(c))); if (A.w.includes(gate) || B.w.includes(gate) || A.w.includes(gate + 7) || B.w.includes(gate + 7)) continue; const pr = shuf([...F]).filter(c => c % 7 < 6 && F.has(c + 1)), tg = pr[0], tp = pr.find(c => dist(c, tg) > 2); if (tp === undefined) continue; [tg, tg + 1, tp, tp + 1].forEach(c => F.delete(c)); const l = shuf([...F]); if (l.length < 6) continue;
    Object.assign(st, { gate, size: [2, 1, 1], box: 2, pieces: [tp, l.pop(), l.pop()], goal: [tg, l.pop(), gate], at: [l.pop(), l.pop()] }); const f = seek(st, 1.2e5); if (!f || f.sol.length < LO) continue; show(10 - mids * 1.2 + rnd(10) / 100 - Math.abs(f.sol.length - (LO + HI) / 2) * .3, st, f);
  } else if (kind === 'light') {
    const n = 13; st.mir = []; while (st.mir.length < n) { const c = both(); if (c < 0) break; st.mir.push(c); } if (st.mir.length < n) continue; const edge = r => { const c = get(r, c => c % 7 === 0 || c < 7 || c % 7 === 6); return c < 0 ? null : [c, c % 7 === 0 ? 1 : c % 7 === 6 ? 3 : 2]; }; st.src = [edge(0), edge(1)]; if (st.src.includes(null)) continue; st.rift = both(); st.gem = [get(0), get(1)]; if (st.rift < 0) continue;
    const good = []; for (let s = 0; s < 1 << n; s++) if (R.beam(st, s, 0).ok && R.beam(st, s, 1).ok) good.push(s); if (!good.length || good.length > 24) continue; const pop = x => { let k = 0; for (; x; x &= x - 1) k++; return k; }, g = good[0]; let at = -1; for (let t = 0; t < 400; t++) { const a = rnd(1 << n), m = Math.min(...good.map(q => pop(q ^ a))); if (m >= LO && m <= HI) { at = a; break; } } if (at < 0) continue; st.at = at; const near = good.reduce((a, b) => pop(b ^ at) < pop(a ^ at) ? b : a), sol = st.mir.map((_, i) => i).filter(i => (near ^ at) >> i & 1), used = new Set([0, 1].flatMap(r => R.beam(st, near, r).path)), hit = st.mir.filter(c => used.has(c)).length, len = R.beam(st, near, 0).path.length + R.beam(st, near, 1).path.length;
    show(hit * 1.2 + len * .25 - mids * 1.2 - good.length * .1, st, { sol, n: good.length }, 'مرايا ' + hit);
  }
}
console.log('جُرّب', tried);
