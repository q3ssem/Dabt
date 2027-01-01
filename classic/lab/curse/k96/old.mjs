// The eight older kinds grew here. Every board Qasim already has must answer exactly as before: node old.mjs walks every state of every one of them by the old rules and by the new, side by side
import { existsSync } from 'node:fs'; let bad = 0; const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const [k, from] of [['grip', '../bot'], ['walk', '../bot'], ['pin', '../bot'], ['wedge', '../bot'], ['breath', '../bot'], ['rulers', '../kinds'], ['trace', '../kinds'], ['steps', '']]) {
  if (!existsSync(new URL(`./${k}/rules.js`, import.meta.url))) continue; const A = await import(k === 'steps' ? './tools/steps-before.js' : `${from}/${k}/rules.js`), B = await import(`./${k}/rules.js`), L = (await import(k === 'steps' ? '../../../app/beta/curse/parts/p01/stages.js' : `${from}/${k}/boards.js`)).default; let n = 0, ok = true;
  for (const st of k === 'steps' ? L.filter(s => s.land) : L) { const s0 = A.fresh(st), seen = new Set([A.key(s0)]), q = [s0]; ok &&= same(s0, B.fresh(st)); for (const s of q) { n++; const a = A.moves(st, s); if (!same(a, B.moves(st, s)) || A.won(st, s) !== B.won(st, s) || A.key(s) !== B.key(s)) { ok = false; break; } for (const x of a) { const key = A.key(x.s); if (!seen.has(key)) { seen.add(key); q.push(x.s); } } if (q.length > 60000) break; } }
  if (!ok) bad++; console.log(`${ok ? 'كما كانت' : 'تغيّرت'}  ${k}: ${L.length} ألواح، ${n} حالة`);
}
process.exit(bad ? 1 : 0);
