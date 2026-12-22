import { STAGES, deal } from './plan.js'; import { idOf, KINDS } from './things.js';
if (STAGES.length !== 30) throw Error('stages'); let last = 0;
STAGES.forEach((s, i) => { const at = `stage ${i + 1}`; if (s.n > s.rooms * 4) throw Error(at + ': more things than places'); if (s.ask === 'thief' && s.swap * 2 > s.n) throw Error(at + ': swaps');
  for (let t = 0; t < 400; t++) { const d = deal(s), all = [...d.items, ...d.others].map(idOf); if (d.items.length !== s.n || new Set(all).size !== all.length) throw Error(at + ': twins that cannot be told apart'); if (s.ask === 'refill' && d.items.length + d.others.length < 5) throw Error(at + ': too few answers'); const k = {}; d.items.forEach(v => k[v.k] = (k[v.k] || 0) + 1); if (Object.values(k).filter(v => v > 1).length !== Math.min(s.pair, s.n >> 1)) throw Error(at + ': pairs'); }
  const load = s.n + (s.by === 'house' ? 3 : 0) + s.pair * .5 + s.rooms; if (i % 10 === 9) { if (load < last) throw Error(at + ': easier than the chapter before'); last = load; } });
console.log('30 stages sound,', KINDS.length, 'things');
