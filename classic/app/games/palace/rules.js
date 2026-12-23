// The memory palace: hide things about the house, let the night empty your head, then bring them back.
// The rules alone: no drawing, no sound, no words.
import { clamp, mix, shuffle } from '../../engines/math/1.js';
import { HOUSE, W as Wd, EDGE } from '../../engines/house/1/spots.js';
import { deal, stages } from './stages.js';
import { same } from '../../engines/things/1.js';
import { VW } from '../../engines/paint/1/core.js';
const SEAT = [215, 794], OPT = [47, 131, 215, 299, 383];
export { SEAT, OPT };
export default {
  id: 'palace', mode: 'stages', stages,
  create(st, api) {
    const { rnd, emit } = api;
    const spots = HOUSE.slice(0, st.rooms).flatMap((R, r) => R.spots.map((d, k) => ({ r, k, d, v: null, o: 0, q: 0, want: 0, until: 0, pop: 0, done: 0 })));
    let items, others, seat, phase, at, log, cur, order, opts, goal, found, candles, hinted, act = 0, lock = 0, cam = 0, vc = 0, to = 0, pan = null, hand = null, fly = null, dark = 0, night = 0, flies = [], steps = 0, edge = 0, enter = 0, glowS = null, ring = 0, puff = [0, 0, 0], teach = null;
    let over = 0, T = 0, dim = [];
    const roomX = i => (cam - i) * Wd, here = s => [roomX(s.r) + s.d.x, s.d.y], live = id => id === act;
    const HUD = { hide: () => api.word('hideN', at + 1, st.n), auto: () => api.word('watchN', at + 1, st.n), night: () => api.word('night'), ask: () => ({ fetch: api.word('bringN', at + 1, st.n), refill: api.word('backN', at + 1, st.n), thief: api.word('foundN', found, goal) })[st.ask], end: () => api.word('over') };
    const hud = () => api.hud(HUD[phase]()), open = (s, v, ms) => { v = v ? 1 : 0; if (s.want !== v) { s.want = v; emit('place', { s, v }); api.wake(); } s.until = ms ? T + ms : 0; }, show = v => { cur = v; enter = 0; };
    async function walk(r, id) { to = clamp(r, 0, st.rooms - 1); const t = performance.now(); while (live(id) && (Math.abs(cam - to) > .02 || Math.abs(vc) > .1) && performance.now() - t < 4000) { api.wake(); await api.wait(30); } return live(id); }
    function start() { const id = ++act, d = deal(st, 8, rnd); items = d.items; others = d.others; for (const s of spots) Object.assign(s, { v: null, o: 0, q: 0, want: 0, until: 0, pop: 0, done: 0, was: null }); at = 0; log = []; candles = 3; hinted = 0; hand = fly = pan = glowS = null; opts = []; flies = []; dark = night = 0; lock = 0; over = 0; found = 0; dim = []; phase = st.by === 'you' ? 'hide' : 'auto'; to = 0; if (cam > st.rooms - 1) cam = st.rooms - 1; show(items[0]); hud(); if (phase === 'auto') watch(id); else { api.say(api.word('hideAll')); teach = api.first ? { t: 0 } : null; } }
    async function watch(id) { // the guest hides them; you only look
      lock = 1; api.say(api.word('watchGuest')); let P = shuffle(spots, rnd).slice(0, st.n); if (!st.jump) P.sort((a, b) => a.r - b.r); await api.wait(1100); const beat = st.quick ? .68 : 1;
      for (const s of P) { if (!live(id)) return; show(items[at]); hud(); if (!await walk(s.r, id)) return; await api.wait(420 * beat); if (!live(id)) return; open(s, 1); await api.wait(230 * beat); if (!live(id)) return; const [x, y] = here(s); fly = { v: cur, a: SEAT, b: [x, y], t: 0, d: .62 * beat, s0: 84, s1: s.d.s }; cur = null; while (live(id) && fly) await api.wait(30); if (!live(id)) return; s.v = s.was = items[at]; s.pop = 1; emit('put'); await api.wait(560 * beat); if (!live(id)) return; open(s, 0); log.push(s); at++; await api.wait(240 * beat); }
      if (live(id)) dusk(id);
    }
    async function dusk(id) { // fireflies, so that nothing is left in the short memory
      lock = 1; show(null); await api.wait(700); if (!live(id)) return; for (const s of spots) if (s.want) open(s, 0); if (st.fly) { phase = 'night'; hud(); night = 1; emit('nightfall'); await api.wait(900); if (!live(id)) return; api.say(api.word('touchFlies')); flies = Array.from({ length: st.fly }, (_, i) => ({ a: rnd() * 6, b: rnd() * 6, u: .5 + rnd() * .5, w: .45 + rnd() * .5, x: 60 + rnd() * 310, y: 200 + rnd() * 380, k: 0 })); lock = 0; while (live(id) && flies.some(f => !f.k)) await api.wait(80); if (!live(id)) return; lock = 1; await api.wait(500); night = 0; flies = []; emit('dawn'); await api.wait(900); } else await api.wait(300); if (live(id)) asking(id); }
    function asking(id) {
      phase = 'ask'; at = 0; const full = spots.filter(s => s.v); order = shuffle(full, rnd);
      if (st.ask !== 'fetch' && !st.jump) order.sort((a, b) => a.r - b.r); if (st.jump) for (let i = 1; i < order.length; i++) if (order[i].r === order[i - 1].r) { const j = order.findIndex((s, k) => k > i && s.r !== order[i - 1].r); if (j > 0) [order[i], order[j]] = [order[j], order[i]]; }
      if (st.ask === 'refill') { for (const s of full) { s.was = s.v; s.v = null; } api.say(api.word('emptied')); next(id); }
      else if (st.ask === 'thief') { const P = shuffle(full, rnd); goal = st.swap * 2; for (let i = 0; i < goal; i += 2) { const [a, b] = [P[i], P[i + 1]]; [a.v, b.v] = [b.v, a.v]; } for (const s of full) s.bad = !same(s.v, s.was); lock = 0; hud(); api.say(api.word('robbed', goal === 2 ? api.word('two') : goal + api.word('things')), 5200); }
      else { api.say(api.word('whereIs')); next(id); }
    }
    async function next(id) { if (at >= st.n) return finish(id); const s = order[at]; if (st.ask === 'fetch') { show(s.v); lock = 0; hud(); return; }
      lock = 1; hud(); glowS = null; opts = []; if (!await walk(s.r, id)) return; const twin = items.find(v => v.k === s.was.k && !same(v, s.was)), left = shuffle(items.filter(v => !same(v, s.was) && v !== twin), rnd), W2 = [...(twin ? [twin] : []), ...left.slice(0, 3), ...others]; opts = shuffle([s.was, ...W2.slice(0, 4)], rnd).map((v, i) => ({ v, i, t: -i * .06 })); glowS = s; ring = 0; open(s, 1); lock = 0; }
    function miss(s) { candles--; puff[candles] = 1; dim[candles] = 1; emit('snuff', { candles }); api.buzz([20, 40, 20]); if (candles <= 0) { lock = 1; const id = act; phase = 'end'; setTimeout(() => { if (!live(id)) return; for (const q of spots) if (q.was) { q.v = q.was; open(q, 1); } api.lose(api.word('outTitle'), api.word('outText')); }, 900); } }
    async function finish(id) { phase = 'end'; lock = 1; show(null); opts = []; glowS = null; over = T; hud(); for (const s of spots) if (s.was) { s.v = s.was; s.pop = 1; } for (const s of spots.filter(s => s.r === Math.round(cam))) { if (!live(id)) return; open(s, 1); const [x, y] = here(s); emit('shine', { x, y }); await api.wait(150); } if (live(id)) api.win(hinted ? Math.min(2, candles) : candles); }
    const find = (x, y) => { let b = null, m = 1e9; for (const s of spots) { const X = roomX(s.r) + s.d.x, dx = Math.abs(x - X), dy = Math.abs(y - s.d.y); if (dx > s.d.w / 2 + 8 || dy > s.d.h / 2 + 8) continue; const q = dx / s.d.w + dy / s.d.h; if (q < m) { m = q; b = s; } } return b; };
    function put(s) { // hiding
      if (s.v) { emit('no'); api.say(api.word('taken')); back(); return; } s.v = s.was = hand.v; s.pop = 1; hand = null; emit('putTap'); api.buzz(8); log.push(s); at++; const id = act; setTimeout(() => live(id) && open(s, 0), 420); if (at < st.n) { show(items[at]); hud(); } else dusk(id); }
    function back() { const h = hand; hand = null; if (!h) return; fly = { v: h.v, a: [h.x, h.y], b: h.home, t: 0, d: .3, s0: 84, s1: h.hs, end: h.end }; }
    function judge(s) { // putting back
      if (same(hand.v, s.was)) { s.v = hand.v; s.pop = 1; hand = null; const [x, y] = here(s), id = act; emit('right', { at }); api.buzz(10); emit('back', { x, y }); glowS = null; opts = []; lock = 1; at++; setTimeout(async () => { if (!live(id)) return; open(s, 0); await api.wait(260); if (live(id)) next(id); }, 620); }
      else { const i = opts.findIndex(o => o.v === hand.v); back(); if (i >= 0) opts[i].bad = 1; miss(s); } }
    async function reach(s) { // fetching
      const id = act; if (s.done) { open(s, 1, 700); api.say(api.word('gone')); return; } lock = 1; open(s, 1); await api.wait(430); if (!live(id)) return; const [x, y] = here(s);
      if (s.v && same(s.v, cur)) { emit('right', { at }); api.buzz(10); emit('found', { x, y }); fly = { v: s.v, a: [x, y], b: SEAT, t: -.25, d: .55, s0: s.d.s, s1: 84, end: () => { const id2 = act; at++; s.done = 1; setTimeout(() => { if (live(id2)) { open(s, 0); next(id2); } }, 260); } }; s.v = null; }
      else { miss(s); if (!s.v) api.say(api.word('empty')); if (phase === 'end') return; await api.wait(950); if (!live(id)) return; open(s, 0); lock = 0; } }
    function accuse() { const s = hand.spot; if (s.bad) { s.bad = 0; s.done = 1; s.v = null; found++; emit('chime', { found }); api.buzz(10); emit('caught', { hand }); hand = null; open(s, 0); hud(); if (found >= goal) { const id = act; lock = 1; setTimeout(() => live(id) && finish(id), 700); } } else { back(); miss(s); open(s, 1, 900); } }
    start();
    let busy;
    return {
      /* what the look may see */
      get cam() { return cam; }, get vc() { return vc; }, roomX, st, spots, get lock() { return lock; }, get dark() { return dark; }, get phase() { return phase; }, here, get glowS() { return glowS; }, get ring() { return ring; }, get flies() { return flies; }, get opts() { return opts; }, get cur() { return cur; }, get hand() { return hand; }, get enter() { return enter; }, get candles() { return candles; }, get fly() { return fly; }, get teach() { return teach; }, get busy() { return busy; },
      idle: true,
      close() { act++; },
      start,
      probe() { return { phase, at, lock, cam, to, candles, found, goal, flies: flies.filter(f => !f.k).map(f => [f.X, f.Y]), cur, target: st.ask === 'fetch' && phase === 'ask' && !lock ? (([x, y]) => ({ r: order[at].r, x: order[at].d.x, y: order[at].d.y }))([0, 0]) : null, want: glowS && { r: glowS.r, x: glowS.d.x, y: glowS.d.y, i: opts.findIndex(o => same(o.v, glowS.was)) }, bad: spots.filter(s => s.bad).map(s => ({ r: s.r, x: s.d.x, y: s.d.y })), free: spots.filter(s => !s.v).map(s => ({ r: s.r, x: s.d.x, y: s.d.y })), SEAT, OPT }; },
      undo() { if (phase !== 'hide' || lock || !log.length || hand) return emit('no'); const s = log.pop(); at--; open(s, 1, 500); s.v = s.was = null; show(items[at]); hud(); },
      async hint() { if (lock || phase !== 'ask') return api.say(phase === 'hide' ? api.word('hintLater') : api.word('waitDawn')); hinted = 1; const id = act; if (st.ask === 'refill') { const bad = opts.filter(o => !same(o.v, glowS.was) && !o.out); for (const o of bad.slice(0, 2)) o.out = 1; api.say(api.word('cutTwo')); return; } const s = st.ask === 'fetch' ? order[at] : spots.find(q => q.bad); api.say(api.word('lookIn', HOUSE[s.r].n)); lock = 1; if (await walk(s.r, id)) lock = 0; },
      down(x, y) {
        teach = null; api.first = 0; if (phase === 'night') { let b = null, m = 46; for (const f of flies) if (!f.k) { const d = Math.hypot(f.X - x, f.Y - y); if (d < m) { m = d; b = f; } } if (b) { b.k = 1; const n = flies.filter(f => f.k).length; emit('fly', { n, b }); } return; }
        if (lock || phase === 'end') return; const take = (v, X, Y, o) => { hand = { v, x: X, y: Y, tx: x, ty: y - 30, vx: 0, vy: 0, r: 0, home: [X, Y], hs: 84, drag: 1, ...o }; emit('take'); api.buzz(5); };
        if (phase === 'hide' && cur && Math.hypot(x - SEAT[0], y - SEAT[1]) < 66 && !fly) { const v = cur; cur = null; take(v, ...SEAT, { end: () => { cur = v; enter = 1; } }); return; }
        if (st.ask === 'refill' && phase === 'ask' && y > EDGE) { const o = opts.find(o => !o.out && Math.abs(x - OPT[o.i]) < 41 && Math.abs(y - SEAT[1]) < 52); if (o) { o.held = 1; take(o.v, OPT[o.i], SEAT[1], { hs: 68, end: () => { o.held = 0; } }); return; } }
        if (st.ask === 'thief' && phase === 'ask') for (const s of spots) if (s.v && s.o > .5) { const [X, Y] = here(s); if (Math.hypot(x - X, y - Y) < 46) { const v = s.v; s.v = null; s.until = 0; take(v, X, Y, { spot: s, hs: s.d.s, end: () => { s.v = v; } }); return; } }
        if (y < EDGE) pan = { x, y, c: cam, t: T, m: 0, lx: x, v: 0 };
      },
      move(x, y) { if (hand) { hand.tx = x; hand.ty = y - 30; } else if (pan) { const d = x - pan.x; pan.m = Math.max(pan.m, Math.abs(d), Math.abs(y - pan.y)); if (pan.m > 9) { let c = pan.c + d / Wd; const hi = st.rooms - 1; if (c < 0) c *= .3; if (c > hi) c = hi + (c - hi) * .3; pan.v = mix(pan.v, (c - cam) / .016, .4); cam = c; } } },
      up(x, y, cancel) {
        if (hand) { const h = hand; h.drag = 0; if (phase === 'hide') { const s = h.over; s && !cancel ? put(s) : back(); } else if (st.ask === 'refill') { h.over === glowS && glowS && !cancel ? judge(glowS) : back(); } else if (st.ask === 'thief') { h.y > EDGE - 40 && !cancel ? accuse() : (back(), open(h.spot, 1, 1600)); } return; }
        if (!pan) return; const p = pan; pan = null; if (p.m > 9) { const v = clamp(p.v, -4, 4), base = Math.round(p.c); to = clamp(Math.abs(v) > .7 ? base + Math.sign(v) : Math.round(cam), 0, st.rooms - 1); vc = v; return; }
        if (cancel || lock) return; if (Math.abs(y - 662) < 40 && (x < 58 || x > VW - 58)) { const n = Math.round(cam) + (x < 58 ? 1 : -1); if (n >= 0 && n < st.rooms) { to = n; emit('tap'); return; } }
        const s = find(x, y); if (!s) return; if (phase === 'hide') { open(s, 1, 1100); return; } if (st.ask === 'fetch') reach(s); else if (st.ask === 'thief') { if (s.done) { open(s, 1, 700); return; } for (const q of spots) if (q !== s && q.want) open(q, 0); open(s, 1, 3200); }
      },
      step(dt, paused, now) { T = now; busy = !!(hand || fly || pan); const calm = api.calm; const t = now / 1000; if (!pan) { const d = to - cam; if (calm) { cam = to; vc = 0; } else if (Math.abs(d) > .0008 || Math.abs(vc) > .004) { vc += (d * 30 - vc * 9.4) * dt; vc = clamp(vc, -2.6, 2.6); cam += vc * dt; busy = true; } else { cam = to; vc = 0; } } steps += Math.abs(pan ? pan.v * .016 : vc * dt); if (steps > .3) { steps = 0; emit('step'); } if (hand?.drag) { const L = hand.tx < 40, Rr = hand.tx > VW - 40; if (L || Rr) { edge += dt; busy = true; if (edge > .34) { edge = -.55; const k = clamp(Math.round(to) + (L ? 1 : -1), 0, st.rooms - 1); if (k !== to) to = k; } } else edge = 0; } if (hand) { const h = hand, k = calm ? 1 : Math.min(1, dt * 17), ox = h.x; h.x += (h.tx - h.x) * k; h.y += (h.ty - h.y) * k; const vx = (h.x - ox) / (dt || .016); h.r += (clamp(-vx * .0011, -.5, .5) - h.r) * Math.min(1, dt * 9); let o = null, m = 74; if (h.drag && (phase === 'hide' || st.ask === 'refill')) for (const s of phase === 'hide' ? spots : glowS ? [glowS] : []) { const [X, Y] = here(s), d = Math.hypot((h.x - X) * .9, (h.y - Y) * .8); if (d < m) { m = d; o = s; } } if (o !== h.over) { if (h.over && h.over !== glowS) open(h.over, 0); h.over = o; if (o) open(o, 1); } } if (fly) { fly.t += dt / fly.d; if (fly.t >= 1) { const f = fly; fly = null; f.end?.(); } } enter = Math.min(1, enter + dt * 3.2); if (enter < 1) busy = true; dark += ((night ? 1 : 0) - dark) * Math.min(1, dt * 2.6); if (Math.abs(dark - night) > .01) busy = true; for (const s of spots) { if (s.until && now > s.until) open(s, 0); if (calm) s.o = s.want; else if (Math.abs(s.want - s.o) > .002 || Math.abs(s.q) > .01) { s.q += ((s.want - s.o) * 170 - s.q * (s.want ? 17 : 24)) * dt; s.o = Math.max(0, s.o + s.q * dt); if (s.o === 0) s.q = 0; busy = true; } if (s.pop > 0) { s.pop = Math.max(0, s.pop - dt * 2.4); busy = true; } } if (glowS) { ring += dt; busy = true; } if (dark > .01) { for (const f of flies) { if (f.k) continue; f.X = clamp(f.x + Math.sin(t * f.u * 1.5 + f.a) * 92 + Math.sin(t * f.w * 2.7 + f.b) * 34, 26, 404); f.Y = clamp(f.y + Math.cos(t * f.w * 1.7 + f.b) * 74 + Math.sin(t * f.u * 3.1) * 22, 150, 690); } if (flies.length) busy = true; } if (st.ask === 'refill' && phase === 'ask') { for (const o of opts) { o.t = Math.min(1, o.t + dt * 3.4); if (o.t < 1) busy = true; if (o.bad) { o.bad = Math.max(0, o.bad - dt * 2.4); if (o.bad) busy = true; } if (o.held || o.out || o.t < 0) continue; } } if (hand) { const o = hand.over ? .86 : 1; hand.z = mix(hand.z ?? .9, o, Math.min(1, dt * 12)); } if (teach && phase === 'hide') { teach.t += dt; busy = true; } }
    };
  }
};
