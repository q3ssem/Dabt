// Every full cover of the deck is counted, cell by cell, merging equal frontiers: each stage has one answer.
import { complete } from './rules.js'; import stages from './stages.js'; import text from './text.js';
function covers(s) { const W = s.w, H = s.h, end = new Map(s.ends.flatMap((e, i) => e.map(p => [p, i + 1]))); let now = new Map([['0,'.repeat(W) + '0', 1]]);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const nx = new Map(), k = end.get(r * W + c) || 0, dn = r < H - 1, rt = c < W - 1, add = (a, n) => { const m = {}; let q = 10; const t = a.map(v => v < 10 ? v : m[v] ||= ++q).join(); nx.set(t, (nx.get(t) || 0) + n); };
    for (const [t, n] of now) { const a = t.split(',').map(Number), u = a[c], l = a[W]; a[c] = a[W] = 0; const swap = (x, y) => a.map(v => v === x ? y : v), set = (i, v) => { const o = a.slice(); for (const j of i) o[j] = v; return o; };
      if (k) { if (u && l) continue; const e = u || l; if (e) { if (e < 10 && e !== k) continue; add(e < 10 ? a : swap(e, k), n); } else { if (dn) add(set([c], k), n); if (rt) add(set([W], k), n); } }
      else if (u && l) { if (u === l ? u > 10 : u < 10 && l < 10) continue; add(u === l ? a : u < 10 ? swap(l, u) : swap(u, l), n); }
      else if (u || l) { if (dn) add(set([c], u || l), n); if (rt) add(set([W], u || l), n); } else if (dn && rt) add(set([c, W], 99), n); } now = nx; }
  return now.get('0,'.repeat(W) + '0') || 0; }
export default ok => { stages.forEach((s, i) => { ok(covers(s) === 1, `المرحلة ${i + 1}: ليس لها حل واحد`); ok(complete(s, s.sol), `المرحلة ${i + 1}: الحل المكتوب`); }); ok(stages.length === 12 && text.names.length === 12, 'اثنتا عشرة مرحلة بأسمائها'); };
