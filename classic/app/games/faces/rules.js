// Names and faces: guests come in one by one; later you give each of them his name again.
// The rules alone: no drawing, no sound, no words.
import { trail, shuffle, inBox, near } from '../../engines/math/1.js';
import { PEOPLE } from '../../engines/things/1.js';
export default {
  id: 'faces', mode: 'run', max: 20, run: { rounds: 6 }, sayY: 60,
  create(_, api) {
    const { run, rnd, emit } = api;
    let G, phase, i, t, cards, hand = null, over = null, errs, cups, look, slide = 0, btn = { x: 215, y: 744, w: 190, h: 58, t: api.word('next') };
    function next() { const L = run.lv, n = Math.min(9, 3 + Math.ceil(L * .6)), near2 = L > 4, F = shuffle(PEOPLE, rnd).slice(0, n), pm = shuffle(api.word('men'), rnd), pw = shuffle(api.word('women'), rnd), nm = near2 ? pm.sort((a, b) => b.length - a.length).flat() : pm.map(a => shuffle(a, rnd)[0]), nw = near2 ? pw.sort((a, b) => b.length - a.length).flat() : pw.map(a => shuffle(a, rnd)[0]); G = F.map(f => ({ f, n: (f.s === 'm' ? nm : nw).shift(), g: f })); const change = L < 3 ? 0 : Math.min(n - 1, 1 + (L >> 2)); for (const q of shuffle(G, rnd).slice(0, change)) { const f = { ...q.f }; if (f.s === 'w') f.hc = shuffle(['#3f8f8a', '#8a4f86', '#c4705a', '#4f7f4a', '#d9a441'].filter(c => c !== f.hc), rnd)[0]; else if (f.head === 'shemagh') f.head = 'ghutra'; else if (f.head === 'ghutra') f.head = 'shemagh'; else if (f.head === 'kufi') { f.head = 'ghutra'; f.hc = '#f7f1e2'; } else f.body = shuffle(['#3a73ad', '#4c8f5a', '#c8452e', '#e0a63c'].filter(c => c !== f.body), rnd)[0]; if (f.s === 'm' && rnd() < .4 && !f.glasses) f.glasses = 1; q.g = f; } phase = 'meet'; i = 0; t = 0; slide = 0; look = Math.max(1.3, 3 - L * .1); errs = 0; hand = null; api.hud(api.word('coffee', n)); emit('turn'); api.wake(); }
    next();
    const cols = () => G.length <= 4 ? 2 : 3;
    const seat = k => { const c = cols(), r = Math.ceil(G.length / c), row = k / c | 0, m = row === r - 1 ? G.length - row * c : c, h = Math.min(170, 470 / r); return [215 + ((m - 1) / 2 - k % c) * (c === 2 ? 178 : 134), 158 + h * (row + .5) + (470 - h * r) / 2, h]; };
    function step() { emit('tap'); if (++i < G.length) { t = 0; slide = 0; emit('pour'); } else { phase = 'coffee'; t = 0; cups = Array.from({ length: 5 }, (_, k) => ({ x: 60 + k * 78 + (rnd() - .5) * 26, y: 230 + rnd() * 270, v: 0, k: 0 })); api.say(api.word('left')); } }
    function ask() { phase = 'ask'; G = shuffle(G, rnd); const c = shuffle(G, rnd); const n = c.length, per = n <= 4 ? 2 : 3; cards = c.map((q, k) => { const row = k / per | 0, m = Math.min(per, n - row * per), R = Math.ceil(n / per); const tx = 215 + ((m - 1) / 2 - k % per) * (per === 2 ? 170 : 132), ty = 676 + row * 58 + (3 - R) * 26; return { q, x: tx, y: 980, tx, ty, hx: tx, hy: ty, r: 0 }; }); api.hud(api.word('guests', n)); api.wake(); }
    return {
      /* what the look may see */
      get slide() { return slide; }, get G() { return G; }, get i() { return i; }, get cups() { return cups; }, seat, get over() { return over; }, get phase() { return phase; }, btn, get hand() { return hand; }, get cards() { return cards; },
      idle: true,
      down(x, y) { if (phase === 'meet') { if (inBox(x, y, btn, 12) && t > .4) btn.down = 1; } else if (phase === 'coffee') { const c = near(cups.filter(c => !c.k), x, y, 48); if (c) { c.k = 1; emit('take'); if (cups.every(c => c.k)) api.later(900, ask); } } else if (phase === 'ask') { const c = near(cards.filter(c => !c.done), x, y, 62); if (c) { hand = c; c.tx = x; c.ty = y - 26; emit('settle'); } } },
      move(x, y) { if (!hand) return; hand.tx = x; hand.ty = y - 26; over = near(G.filter(q => !q.ok), x, y - 26, 80, q => { const [X, Y] = seat(G.indexOf(q)); return [X, Y + 18]; }); },
      up(x, y) { if (btn.down) { btn.down = 0; if (inBox(x, y, btn, 16)) step(); return; } if (!hand) return; const c = hand; hand = null; if (over) { if (over === c.q) { c.done = 1; over.ok = 1; const [X, Y] = seat(G.indexOf(over)); emit('e5', { G, X, Y }); const left = G.filter(q => !q.ok).length; api.hud(left ? api.word('guests', left) : ''); if (!left) { phase = 'end'; if (!run.mark(true, 1)) api.later(1500, next); } } else { errs++; over.bad = 1; emit('no'); if (errs > 1) { phase = 'end'; if (!run.mark(false, 1)) api.later(3200, next); } else api.say(api.word('notHis'), 1600); c.tx = c.hx; c.ty = c.hy; } } else { c.tx = c.hx; c.ty = c.hy; } over = null; },
      probe() { if (phase === 'meet') return t > .6 ? { tap: [btn.x, btn.y] } : null; if (phase === 'coffee') { const c = cups.find(c => !c.k); return c ? { tap: [c.x, c.y] } : null; } if (phase !== 'ask') return null; const c = cards.find(c => !c.done); if (!c || Math.abs(c.y - c.ty) > 3) return null; const [X, Y] = seat(G.indexOf(c.q)); return { drag: [[c.x, c.y], [X, Y + 44]] }; },
      step(dt) { if (!api.paused) t += dt; if (phase === 'meet') { slide = Math.min(1, slide + dt * 2.6); btn.t = i < G.length - 1 ? api.word('next') : api.word('done'); if (t > look * 3.4) step(); } else { if (phase === 'coffee') { for (const c of cups) { c.v += (c.k - c.v) * Math.min(1, dt * 6); } } else { G.forEach((q, k) => { q.bad = Math.max(0, (q.bad || 0) - dt); }); } } if (phase === 'ask') { for (const c of cards.filter(c => !c.done).sort((a, b) => (a === hand) - (b === hand))) { trail(c, dt, c === hand ? 18 : 10, api.calm); } } }
    };
  }
};
