// The gaps between the passers-by, painted: gaps of stone in the water, the paths between them, and the crossings of wood. Every crossing has a sign, and a ring of its own below with the same sign:
// the beats when it may be entered are red, and the hand stands on the beat that is now. One who stands beside a seat waits by a touch on himself.
import * as R from './rules.js'; import SAY from './text.js'; import { load, put, back, spark, ring, H } from './pieces.js'; import { stand, loadHero } from '../crew/crew.js'; import { rr } from '../../../../engines/lab/3/kit.js'; import { mate, pal, mid as box, folds } from './hand.js';
const INK = '#3a2414', WHO = 'riwaa', TALL = 60, X = c => 61 + c % R.W * 77, Y = c => 62 + (c / R.W | 0) * 75, D = 537, TAU = Math.PI * 2, DOT = '#fff1d2';
const dials = st => st.gates.length + (st.land ? 1 : 0), dial = (st, i) => [215 + (i - (dials(st) - 1) / 2) * 97, D], link = ([a, b]) => ({ x: (X(a) + X(b)) / 2, y: (Y(a) + Y(b)) / 2, r: Math.atan2(Y(b) - Y(a), X(b) - X(a)), up: a % R.W === b % R.W });
/** every ring below: one for a crossing, and the last one for the gap that is shut to those who come at the wrong beat. POST: where the mate stands */
const turns = st => [...st.gates, ...(st.land ? [[st.land[0], st.land[0], st.land[1], st.land[2]]] : [])], POST = [405, 462];
/** the four signs, told apart by their shape */
const sign = (g, i, x, y, r) => { g.beginPath(); if (i === 0) { g.moveTo(x, y - r); g.lineTo(x + r, y + r * .8); g.lineTo(x - r, y + r * .8); g.closePath(); } else if (i === 1) g.arc(x, y, r * .92, 0, 7); else if (i === 2) g.rect(x - r * .84, y - r * .84, r * 1.68, r * 1.68); else { const k = r * .36; for (const [u, v] of [[-k, -r], [k, -r], [k, -k], [r, -k], [r, k], [k, k], [k, r], [-k, r], [-k, k], [-r, k], [-r, -k], [-k, -k]]) g.lineTo(x + u, y + v); g.closePath(); } g.fill(); };
const star = (g, x, y, r, fill) => { g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .42 : r; g.lineTo(x + Math.sin(q) * k, y - Math.cos(q) * k); } g.closePath(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = fill; g.fill(); };
const plate = (g, x, y, w, h, night) => { g.fillStyle = night ? '#141a2c' : INK; g.strokeStyle = night ? '#9c8f6c' : '#f3dca6'; g.lineWidth = 1.8; rr(g, x - w / 2, y - h / 2, w, h, Math.min(w, h) / 2); g.fill(); g.stroke(); };
/** the seal of a crossing, the same at its boards and on its ring: a shield of the shape of its sign, in its own colour, and the way it is drawn */
const TONE = ['#7cc4f2', '#a9d767', '#dcb0ff', '#ffc27a'];
const seal = (g, i, x, y, l, night, q = 1) => { const up = l?.up, W = l ? up ? 28 : 46 : 28, V = l ? up ? 46 * q : 28 : 28, ax = l ? Math.cos(l.r) : 0, ay = l ? Math.sin(l.r) : 0; g.fillStyle = INK; rr(g, x - W / 2 - 3, y - V / 2 - 3, W + 6, V + 6, 12); g.fill(); g.fillStyle = night ? '#141a2c' : '#4a2e1a'; g.strokeStyle = TONE[i]; g.lineWidth = 3; rr(g, x - W / 2, y - V / 2, W, V, 10); g.fill(); g.stroke(); g.fillStyle = TONE[i]; sign(g, i, x - ax * 9, y - ay * 9 * q, 8.6 * q); if (!l) return; g.save(); g.translate(x + ax * 11, y + ay * 11 * q); g.rotate(l.r); g.strokeStyle = DOT; g.lineWidth = 3.2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-3.5, -5.5); g.lineTo(3, 0); g.lineTo(-3.5, 5.5); g.stroke(); g.restore(); };
/** its colour round its ring, and along its boards */
const rim = (g, i, x, y, r) => { for (const [k, w] of [[INK, 6], [TONE[i], 3.2]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } };
function scene(g, b, api) {
  const st = api.st, night = api.night, o = { night }; back(g, b, night); const all = new Set([...st.ways, ...st.gates].flatMap(w => w.slice(0, 2)));
  for (const w of st.ways) { const { x, y, r } = link(w); put(g, 'way', x, y, { ...o, r: r % Math.PI, w: w[0] % R.W === w[1] % R.W ? 52 : 54, h: 25, shade: 3 }); }
  for (const c of all) { put(g, c === st.goal ? 'goal' : st.wait.includes(c) ? 'seat' : 'gap' + (c * 7 + (c / R.W | 0)) % 3, X(c), Y(c), { ...o, shade: 3 }); if (st.wait.includes(c)) put(g, 'bench', X(c), Y(c) - 9, { ...o, shade: 2 }); }
  star(g, X(st.goal), Y(st.goal), 13, night ? '#d8c27a' : '#ffe9a3');
  turns(st).forEach((w, i) => {
    const [x, y] = dial(st, i); put(g, 'dial', x, y, { ...o, shade: 3 }); g.save(); g.translate(x, y); g.fillStyle = night ? '#8a7565' : '#eec68a'; g.beginPath(); g.arc(0, 0, 36.6, 0, 7); g.arc(0, 0, 25, 0, 7, true); g.fill(); const a = TAU / st.L;
    for (let t = 0; t < st.L; t++) { g.save(); g.rotate(t * a); if (R.open(w, t, st.L)) put(g, 'beat', 0, -31, { ...o, w: 31 * a + 1.4, h: 14 }); g.rotate(a / 2); g.strokeStyle = night ? '#2a2018' : '#8a5f33'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -25); g.lineTo(0, -36.6); g.stroke(); g.restore(); } g.restore();
    rim(g, i, x, y, 42); const l = i < st.gates.length ? link(w) : null; seal(g, i, x, y - (l?.up ? 53 : 48), l, night, .86);
  });
}
function make(api) {
  const { snd } = api; let mv = null, bad = null, glow = null, show = null, tip = null, seen = {}, face = 1, T = 0, tapped = null, beat = 0; const st = () => api.st;
  const no = (x, y, word) => { bad = { x, y, t: 1 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[word], 2600); api.wake(); };
  /** what a thing means, said when it is touched, with a line round it. A touch where there is nothing says again how it is played */
  const tell = (word, ...pts) => { tip = { pts, t: 1 }; api.say(SAY[word], 4600); api.wake(); };
  const once = (word, ...pts) => { if (seen[word] || api.over || api.busy) return; seen[word] = 1; tell(word, ...pts); };
  /** a crossing touched at its sign or on its boards, from afar */
  const board = (x, y) => st().gates.findIndex(w => { const l = link(w); return Math.hypot(x - l.x, y - l.y) < 20 || Math.hypot(x - (l.up ? l.x + 27 : l.x), y - (l.up ? l.y : l.y - 27)) < 22; });
  const act = m => { const [c] = api.s; mv = { m, a: c, b: m === 'w' ? c : m, k: 0, len: m === 'w' ? .38 : .42 }; if (m !== 'w' && X(m) !== X(c)) face = Math.sign(X(m) - X(c)); snd.cut(m === 'w' ? 'hit' : 'dull', { len: .1, vol: .22, rate: m === 'w' ? .8 : 1.6 }); api.wake(); };
  const done = () => { const { m } = mv; mv = null; api.commit(R.apply(st(), api.s, m)); beat = api.s[1]; const [c] = api.s; if (st().wait.includes(c)) once('seat', [X(c), Y(c), 60, 60, 30]); else if (st().gates.some(w => w[1] === c)) once('back', ...st().gates.filter(w => w[1] === c).map(w => { const l = link(w); return [l.x, l.y, l.up ? 34 : 64, l.up ? 64 : 34]; })); };
  const gate = (a, b) => st().gates.findIndex(([x, y]) => x === a && y === b || x === b && y === a), known = c => [...st().ways, ...st().gates].some(w => w[0] === c || w[1] === c);
  const at = (x, y) => { let q = null, d = 34; for (let c = 0; c < 30; c++) { const e = Math.hypot(x - X(c), y - Y(c)); if (e < d && known(c)) { d = e; q = c; } } if (q !== null && d < 25) return q; const [me] = api.s, i = st().gates.findIndex(w => { const l = link(w); return Math.abs(x - l.x) < 22 && Math.abs(y - l.y) < 22; }); if (i >= 0) { const [a, b] = st().gates[i]; if (a === me || b === me) return a === me ? b : a; } return q; };
  return {
    get idle() { return !mv; }, way: m => [m === 'h' ? POST : m === 'w' ? [X(api.s[0]), Y(api.s[0])] : [X(m), Y(m)]],
    sync(all) { mv = bad = glow = show = tapped = tip = null; beat = api.s[1]; if (all) { face = 1; seen = {}; } }, rush() { if (mv) done(); glow = null; },
    down(x, y) { if (mv) return; tip = null; if (st().post && Math.hypot(x - POST[0], y - POST[1]) < 34) { tapped = { h: 1 }; return; } const i = turns(st()).findIndex((_, i) => { const [u, v] = dial(st(), i); return Math.hypot(x - u, y - v) < 50; }); tapped = i >= 0 ? { i } : { c: at(x, y) }; }, move() {},
    up(x, y) {
      const q = tapped; tapped = null; if (!q || mv) return; if (q.h) { glow = null; if (api.s[2]) return tell('post', [POST[0], POST[1], 46, 60]); snd.cut('hit', { len: .2, vol: .3, rate: .7 }); api.commit(R.apply(st(), api.s, 'h')); return; } if (q.i !== undefined) { show = { i: q.i, t: 1 }; return tell(st().land && q.i === dials(st()) - 1 ? 'land' : 'dial'); } const { c } = q, [me] = api.s, far = board(x, y); if (at(x, y) !== c) return; if (far >= 0 && !(st().gates[far].includes(me) && st().gates[far].includes(c)) && !(c !== null && Math.hypot(x - X(c), y - Y(c)) < 25)) { show = { i: far, t: 1 }; return tell('gate'); } if (c === null) return tell('play'); const m = c === me ? 'w' : c, w = R.why(st(), api.s, m); glow = null; if (!w) return act(m);
      if (w === 'late') { mv = { a: me, b: c, k: 0, len: .36, no: true }; show = { i: dials(st()) - 1, t: 1 }; return no(X(c), Y(c), w); } if (w === 'shut') { const l = link([me, c]); mv = { a: me, b: c, k: 0, len: .36, no: true }; if (X(c) !== X(me)) face = Math.sign(X(c) - X(me)); show = { i: gate(me, c), t: 1 }; return no(l.x, l.y, w); } no(X(c), Y(c), w);
    },
    tick(dt) {
      T += dt; let live = !!glow; if (mv) { live = true; mv.k = Math.min(1, mv.k + dt / mv.len); if (!mv.no && !api.s[2]) beat = api.s[1] + mv.k; if (mv.k >= 1) { if (mv.no) mv = null; else done(); } }
      if (tip) { tip.t -= dt * .3; live = true; if (tip.t <= 0) tip = null; } if (bad) { bad.t -= dt * .9; live = true; if (bad.t <= 0) bad = null; } if (show) { show.t -= dt * .55; live = true; if (show.t <= 0) show = null; } return live;
    },
    async play(m) { const W = t => new Promise(q => setTimeout(q, t)); glow = null; if (m === 'h') api.commit(R.apply(st(), api.s, m)); else act(m); while (mv) await W(16); await W(90); }, glow(m) { glow = { m }; },
    draw(g, now) {
      const s = st(), night = api.night, [me, t] = api.s, o = { night };
      const C = pal(night), hand = (x, y) => { const h = 38; g.save(); g.translate(x, y); g.rotate(beat * TAU / s.L); const a = Math.PI / s.L; for (const [c, u] of [[INK, 6], ['#fff8dc', 2.8]]) { g.strokeStyle = c; g.lineWidth = u; g.lineJoin = 'round'; g.beginPath(); g.arc(0, 0, 38, -Math.PI / 2 - a, -Math.PI / 2 + a); g.arc(0, 0, 24, -Math.PI / 2 + a, -Math.PI / 2 - a, true); g.closePath(); g.stroke(); } put(g, 'hand', 0, -.346 * h, { ...o, w: 13, h, shade: 1.5 }); g.restore(); };
      if (s.land) { const i = dials(s) - 1, [x, y] = dial(s, i), u = X(s.land[0]), v = Y(s.land[0]), on = R.lands(s, s.land[0], t, s.post && api.s[2]); hand(x, y); for (const [c, w] of [[INK, 8], [on ? '#ffd84d' : '#d2553c', 4.4]]) { g.strokeStyle = c; g.lineWidth = w; for (const a of [.5, 3.64]) { g.beginPath(); g.arc(u, v, 29, a, a + 2.14); g.stroke(); } } seal(g, i, u - 25, v + 24, null, night); if (show?.i === i) { g.globalAlpha = Math.min(1, show.t * 3); ring(g, x, y - 5, 92, 100, now, 46); ring(g, u, v, 62, 62, now, 31); g.globalAlpha = 1; } }
      if (s.post) { const on = !!api.s[2]; box(g, POST[0], POST[1] + 30, 40, 10, 5, C.wood, C.ink, 2); mate(g, POST[0], POST[1] + 26, 4, C, { on, arm: on ? -2.4 : undefined }); if (on) { plate(g, POST[0] - 8, POST[1] - 42, 30, 22, false); g.fillStyle = '#ffe14d'; for (const z of [-5, 3]) g.fillRect(POST[0] - 9 + z, POST[1] - 48, 4, 12); } }
      s.gates.forEach((w, i) => {
        // whoever stands at its end finds it open: back against the arrow is always free
        const l = link(w), on = R.open(w, t, s.L) || !mv && me === w[1]; put(g, on ? 'gate0' : 'gate1', l.x, l.y, { ...o, r: l.up ? Math.PI / 2 : 0, w: 62, h: 32, shade: 3 });
        // its sign, and the way it is drawn
        seal(g, i, l.up ? l.x + 30 : l.x, l.up ? l.y : l.y - 30, l, night);
        const [x, y] = dial(s, i), h = 38; g.save(); g.translate(x, y); g.rotate(beat * TAU / s.L); const a = Math.PI / s.L; for (const [c, u] of [[INK, 6], ['#fff8dc', 2.8]]) { g.strokeStyle = c; g.lineWidth = u; g.lineJoin = 'round'; g.beginPath(); g.arc(0, 0, 38, -Math.PI / 2 - a, -Math.PI / 2 + a); g.arc(0, 0, 24, -Math.PI / 2 + a, -Math.PI / 2 - a, true); g.closePath(); g.stroke(); } put(g, 'hand', 0, -.346 * h, { ...o, w: 13, h, shade: 1.5 }); g.restore();
        if (show?.i === i) { g.globalAlpha = Math.min(1, show.t * 3); ring(g, x, y - 5, 92, 100, now, 46); ring(g, l.x, l.y, l.up ? 34 : 64, l.up ? 64 : 34, now); g.globalAlpha = 1; }
      });
      if (!mv && !api.over && !api.busy) for (const c of [...R.next(s, me)]) if (!R.why(s, api.s, c)) { g.fillStyle = night ? 'rgba(255,240,200,.75)' : '#fff'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.ellipse(X(c), Y(c) + 8, 6, 4.4, 0, 0, 7); g.fill(); g.stroke(); }
      if (glow?.m === 'h') ring(g, POST[0], POST[1], 48, 66, now); else if (glow) { const c = glow.m === 'w' ? me : glow.m; ring(g, X(c), Y(c), 56, 56, now, 28); }
      const k = mv ? mv.k * mv.k * (3 - 2 * mv.k) : 0, f = mv?.no ? Math.sin(mv.k * Math.PI) * .3 : k, x = mv ? X(mv.a) + (X(mv.b) - X(mv.a)) * f : X(me), y = mv ? Y(mv.a) + (Y(mv.b) - Y(mv.a)) * f : Y(me), hop = mv ? Math.abs(Math.sin(mv.k * Math.PI)) * (mv.m === 'w' ? 3 : 6) : 0;
      g.save(); g.translate(x, y + 17); g.fillStyle = 'rgba(30,12,0,.34)'; g.beginPath(); g.ellipse(0, 0, 14, 5, 0, 0, 7); g.fill(); g.translate(0, -hop); stand(g, WHO, TALL, face); g.restore();
      if (glow?.m === 'w' || !mv && !api.over && !api.busy && s.wait.includes(me)) { const y = Y(me) - 58; plate(g, X(me), y, 34, 24, false); g.fillStyle = '#ffe14d'; for (const i of [-1, 0, 1]) { g.beginPath(); g.arc(X(me) + i * 8, y, 2.6, 0, 7); g.fill(); } }
      if (tip) { g.globalAlpha = Math.min(1, tip.t * 4); for (const [x, y, w, h, r] of tip.pts) ring(g, x, y, w, h, now, r); g.globalAlpha = 1; }
      if (bad) spark(g, bad.x, bad.y, bad.t);
    }
  };
}
export default { load: () => Promise.all([load(), loadHero([WHO])]), sounds: ['dull', 'hit'], color: { day: '#1f6f78', night: '#0b2230' }, top: -26, bottom: H, scene, make: api => folds(make(api)) };
