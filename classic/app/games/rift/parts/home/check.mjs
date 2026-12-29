// node check.mjs: يمر على كل حالة ممكنة، ويتأكد أن النهاية تُبلغ من كل واحدة، وأن التلميح وحده يوصل
import { fresh, act, hint, shut, lit } from './rules.mjs';
const ALL = ['k', 'w', 'h', 'chest', 'glasses', 'sampler', 'plan', 'stove', 'lock', 'unlock', 'rift', 'scratch', 'flower'], key = s => JSON.stringify(s), s0 = fresh(() => 0), Q = [s0], back = new Map([[key(s0), []]]), dist = new Map([[key(s0), 0]]), end = []; let edges = 0;
// اللاعب لا يخمّن القفل: unlock بعد رؤية العلامات فقط
const moves = s => { const L = []; for (const w of 'LF') for (const a of ALL) { if (a === 'unlock' && !s.saw) continue; const r = act(s, w, a); if (r.ok) L.push([w, a, r.s]); } return L; };
for (const s of Q) { if (s.done) { end.push(key(s)); continue; } for (const [, , n] of moves(s)) { edges++; const k = key(n); if (!back.has(k)) { back.set(k, []); dist.set(k, dist.get(key(s)) + 1); Q.push(n); } back.get(k).push(key(s)); } }
const ok = new Set(end), S = [...end]; while (S.length) for (const p of back.get(S.pop())) if (!ok.has(p)) { ok.add(p); S.push(p); }
const bad = Q.filter(s => !ok.has(key(s))); console.log('الحالات', Q.length, 'النقلات', edges, 'حالات عالقة', bad.length, 'أقصر حل', Math.min(...end.map(k => dist.get(k)))); if (bad.length) { console.log(bad[0]); process.exit(1); }
// هل الاحتجاز لازم؟ بلا trap وبلا دخول ليان قبل فتح المطبخ لا تُرى العلامات
console.log('رؤية العلامات تلزم أن يكون أحدهما خلف باب مسدود:', Q.every(s => s.chest === 'm' || !(lit(s) && s.room.L === 'w') || shut(s, 'k') || shut(s, 'w')));
// اتباع التلميح
let s = s0, n = 0; const DO = { glasses: ['w', 'glasses'], give: ['h', 'rift'], get: ['h', 'rift'], plan: ['w', 'plan'], wait: ['w'], fire: ['k', 'stove'], sampler: ['w', 'sampler'], lock: ['w', 'unlock'], free_w: ['h', 'chest'], free_k: ['h', 'chest'], push1: ['h', 'chest'], push2: ['h', 'chest'] };
while (!s.done && n++ < 60) { const [w, h] = hint(s); for (const a of DO[h]) { if (a.length === 1 && s.room[w] === a) continue; if (a.length === 1 && a !== 'h' && s.room[w] !== 'h') { const r = act(s, w, 'h'); if (r.ok) s = r.s; } const r = act(s, w, a); if (!r.ok) { console.log('التلميح تعثر', w, h, a, r.why, s); process.exit(1); } s = r.s; } }
console.log('التلميح وحده يصل إلى النهاية:', !!s.done, 'بعد', n, 'تلميحًا');
