// The quarter remembered: look at the street, then the wind takes pieces of it; put every piece back on its own house.
// The rules alone: no drawing, no sound, no words.
import { ease, clamp, mix, trail, shuffle, near } from '../../engines/math/1.js';
const FOOT = 604, HOT = ['#c8452e', '#3a73ad', '#e0a63c', '#4c8f5a', '#8a4f92', '#2f9a94'], WALL = ['#e6c69a', '#dba987', '#ead9b4', '#cfb58c', '#e0b694'];
const SPOT = { roof: [0, -1], win: [0, 62], awn: [0, 112], door: [0, 163], pot: [.37, 176] };
export { FOOT };
export default {
  id: 'hood', mode: 'run', max: 22, run: { rounds: 6 }, sayY: 190,
  create(_, api) {
    const { run, rnd, emit } = api;
    let homes, slots, tray, phase, t, look, hand = null, over = null, errs, wind = 0, ghosts = [];
    const at = s => [s.h.x + SPOT[s.k][0] * s.h.w, s.h.top + SPOT[s.k][1]];
    function next() { const L = run.lv, H = Math.min(5, 3 + (L >> 2)), Wd = 400 / H; homes = Array.from({ length: H }, (_, i) => ({ x: 15 + Wd * (i + .5), w: Wd - 7, top: FOOT - 196, c: WALL[(i * 2 + (rnd() * 2 | 0)) % 5] })); const n = Math.min(10, 3 + Math.ceil(L * .55)), kinds = ['roof', 'win', 'awn', 'door', 'pot'], few = Math.min(6, 6); slots = []; for (const k of kinds) { const cols = shuffle(HOT, rnd).slice(0, Math.min(few, H)), same = L > 4 && rnd() < .5; homes.forEach((h, i) => slots.push({ k, h, v: rnd() * 3 | 0, c: same ? cols[i % 2] : cols[i], full: true })); for (let i = 0; i < H; i++) for (let j = 0; j < i; j++) { const a = slots.at(-1 - i), b = slots.at(-1 - j); if (a.v === b.v && a.c === b.c) a.v = (a.v + 1) % 3; } }
      let use = L < 2 ? shuffle(kinds, rnd).slice(0, 2) : L < 4 ? shuffle(kinds, rnd).slice(0, 3) : kinds; for (;;) { tray = shuffle(slots.filter(s => use.includes(s.k)), rnd).slice(0, n); if (tray.some(s => tray.some(o => o !== s && o.k === s.k))) break; } tray = shuffle(tray, rnd).map((s, i, a) => { const r = a.length > 5 ? Math.ceil(a.length / 2) : a.length, row = i < r ? 0 : 1, m = row ? a.length - r : r; return { k: s.k, v: s.v, c: s.c, s, x: 0, y: 0, tx: 215 + ((m - 1) / 2 - (row ? i - r : i)) * 78, ty: a.length > 5 ? 746 + row * 72 : 780, r: 0, w: 0, fly: 0 }; }); errs = 0; phase = 'look'; t = 0; look = Math.max(3, 4.4 + tray.length * .42 - L * .15); api.say(api.word('learn'), 2200); api.wake(); }
    next();
    function blow() { phase = 'wind'; wind = 1; emit('wind'); tray.forEach((p, i) => { p.s.full = false;[p.x, p.y] = at(p.s); p.fly = -i * .07; p.x0 = p.x; p.y0 = p.y; }); api.later(1500, () => { phase = 'put'; api.hud(api.word('left', tray.length)); }); }
    const free = p => slots.filter(s => !s.full && s.k === p.k);
    return {
      /* what the look may see */
      get homes() { return homes; }, at, get wind() { return wind; }, get phase() { return phase; }, get over() { return over; }, get hand() { return hand; }, get slots() { return slots; }, get t() { return t; }, get look() { return look; }, get tray() { return tray; },
      idle: true,
      down(x, y) { if (phase === 'look' && y > 700 && t > 1) return blow(); if (phase !== 'put') return; const p = near(tray.filter(p => !p.done), x, y, 46); if (p) { hand = p; p.tx0 = p.tx; p.ty0 = p.ty; p.tx = x; p.ty = y - 34; emit('take'); api.buzz(5); } },
      move(x, y) { if (hand) { hand.tx = x; hand.ty = y - 34; over = near(free(hand), x, y - 34, 74, at); } },
      up() { if (!hand) return; const p = hand; hand = null; if (over && over.c === p.c && over.v === p.v) { over.full = true; p.done = 1; over.pop = 1; const [x, y] = at(over); emit('settle', { tray, x, y }); const left = tray.filter(q => !q.done).length; api.hud(left ? api.word('left', left) : ''); if (!left) { phase = 'end'; api.later(250, () => { if (!run.mark(true)) api.later(1300, next); }); } } else { if (over) { errs++; if (errs > 1) { phase = 'end'; emit('no'); tray.forEach(q => { if (!q.done) { q.home = 1;[q.tx, q.ty] = at(q.s); } }); if (!run.mark(false, 1)) api.later(2400, next); over = null; return; } emit('no'); api.say(api.word('notThere'), 1700); } p.tx = p.tx0; p.ty = p.ty0; } over = null; },
      probe() { if (phase === 'look') return t > 1.2 ? { tap: [215, 800] } : null; const p = phase === 'put' && tray.find(p => !p.done); if (!p || Math.hypot(p.x - p.tx, p.y - p.ty) > 4) return null; const [x, y] = at(p.s); return { drag: [[p.x, p.y], [x, y + 34]] }; },
      step(dt) { if (!api.paused) t += dt; if (phase === 'look' && t > look) blow(); wind = Math.max(0, wind - dt * .55); for (const s of slots) { s.pop = Math.max(0, (s.pop || 0) - dt * 3); } if (phase !== 'look') { for (const p of tray) { if (p.done) continue; if (phase === 'wind') { p.fly = Math.min(1, p.fly + dt / 1.05); const q = ease(clamp(p.fly, 0, 1)); p.x = mix(p.x0, p.tx, q) + Math.sin(q * Math.PI) * 60 * Math.sin(p.x0); p.y = mix(p.y0, p.ty, q) - Math.sin(q * Math.PI) * 120; p.r = Math.sin(q * Math.PI) * 5; } else if (p !== hand) trail(p, dt, 12, api.calm); if (p === hand) continue; } } if (hand) { trail(hand, dt, 17, api.calm); } }
    };
  }
};
