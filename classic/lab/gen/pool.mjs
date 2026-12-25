// غرف البيت الخشبي المفروشة: المدفأة في الوسط، والطاولة فوق على جنب، والقطع الجانبية على جدرانها، والفرشة خالية. قطعة: [الاسم، خاناتها]
const rnd = n => Math.random() * n | 0, pick = a => a[rnd(a.length)], shuf = a => { a = a.slice(); for (let i = a.length; i > 1;) { const j = rnd(i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** door: خانة باب في الجدار الخلفي أو -1. table: هل في الغرفة طاولة ثابتة */
export function room({ door = -1, table = true, lo = 12, hi = 15 } = {}) {
  for (;;) {
    const S = [], on = new Set(), T = shuf(['t1', 't2', 't3', 't4', 't5', 't6']), D = shuf(['w1', 'w3']), side = shuf(['s1', 's2', 's4']), small = shuf(['c5', 'c6', 'c7', 'c8', 'b2']), add = (n, cs) => { if (n === undefined || cs.some(c => on.has(c))) return false; cs.forEach(c => on.add(c)); S.push([n, cs]); return true; };
    add('w2', [2, 3, 4]); const wide = rnd(2); for (const [i, a] of [[0, 0], [1, 5]]) if (door === a || door === a + 1) add(T.pop(), [door === a ? a + 1 : a]); else if (i === wide || !rnd(3)) add(D.pop(), [a, a + 1]); else { add(T.pop(), [a]); add(T.pop(), [a + 1]); }
    const R = rnd(2); if (table) { const at = R ? [12, 13] : [7, 8]; if (door >= 0 && at.includes(door + 7)) continue; add('m1', at); }
    for (const e of [0, 6]) { let y = on.has(7 + e) ? 2 : 1 + rnd(2), sofa = !rnd(2); while (y < 5) { const c = y * 7 + e, k = Math.random(); if (k < .5 && y < 4 && side.length) { add(side.pop(), [c, c + 7]); y += 2; } else if (k < .7 && sofa && !S.some(q => q[0] === 's3')) { add('s3', [c]); y++; } else if (y === 4 && k < .95) { add(small.pop(), [c]); y++; } else y++; } }
    if (rnd(2)) { const c = 29 + rnd(5); if (!on.has(c - 1) || !on.has(c + 1)) add(pick(['b1', 'b2']), [c]); } if (new Set(S.map(q => q[0])).size !== S.length) continue; const w = [...on].sort((a, b) => a - b); if (w.length < lo || w.length > hi) continue;
    const open = [...Array(35).keys()].filter(c => !on.has(c)), q = [open[0]], v = new Set(q); for (const c of q) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = c % 7 + x, Y = (c / 7 | 0) + y, t = Y * 7 + X; if (X < 0 || X > 6 || Y < 0 || Y > 4 || on.has(t) || v.has(t)) continue; v.add(t); q.push(t); } if (v.size !== open.length) continue;
    return { S, w };
  }
}
export const RUG = [16, 17, 18, 23, 24, 25];
if (process.argv[1].endsWith('pool.mjs')) { const [, , n, o] = process.argv, L = [], J = []; for (let i = 0; i < +n; i++) { const z = room(JSON.parse(o || '{}')); L.push([...Array(35).keys()].map(c => +z.w.includes(c)).join('')); J.push(z.S); } const { writeFileSync: W } = await import('fs'); W(process.argv[4] + '.txt', L.join('\n') + '\n'); W(process.argv[4] + '.json', JSON.stringify(J)); console.log(new Set(L).size); }
