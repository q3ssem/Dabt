// The gripper of two rails, painted. Each rail from its outer side inwards: the rests, the painted rail, the fixed jaw, the bar with its teeth, the sliding jaw; and one carriage between the two.
// A bite of the rules is a tooth of iron on the bar, the same above and below, for one jaw closes on it from each side. The place of a load is its brass pin, and a pin lies in the hollow of a rest.
import * as R from './rules.js'; import SAY from './text.js'; import { load, size, put, back, spark, ring, ways, tap, H } from './pieces.js'; import { clamp } from '../../../../engines/lab/3/kit.js'; import { mate, badge, line as rope, mid as box, pal, folds } from './hand.js';
const X0 = 50, S = 27.5, L = 25, E = 405, INK = '#3a2414', px = p => X0 + p * S;
// up: the fixed jaw hangs above its bar. The heights of: the rest, the pin, the fixed jaw, the bar, the sliding jaw, the star
const ROW = [{ up: 1, rest: 63.5, pin: 57, fix: 118.5, bar: 156, jaw: 193, star: 86 }, { up: 0, rest: 412.5, pin: 406, fix: 343.5, bar: 305, jaw: 267, star: 380 }], CAR = 223, CAP = 34;
// the third showing: where the mate stands for each load, and where he rests
const MX = i => i < 0 ? 215 : 100 + i * 230, MY = 536;
const star = (g, x, y, r, fill) => { g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .42 : r; g.lineTo(x + Math.sin(q) * k, y - Math.cos(q) * k); } g.closePath(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = fill; g.fill(); };
function scene(g, b, api) { const night = api.night; back(g, b, night); api.st.rails.forEach((r, i) => { const o = ROW[i]; for (const p of [...r.rests].sort((a, b) => (a === r.goal) - (b === r.goal))) put(g, p === r.goal ? 'goal' : 'rest', px(p), o.rest, { night, shade: 2 }); star(g, px(r.goal), o.star, 10, night ? '#d8c27a' : '#ffe9a3'); }); }
/** the glass grows downward only when a mate has to stand there */
let more = 0;
function make(api) {
  more = api.st.mate ? 72 : 0;
  const { snd } = api; let dc = 0, mv = null, hold = null, bad = null, glow = null, told = false, tip = null, off = null, mx = 215; const st = () => api.st, shut = {};
  const no = (x, y, word) => { bad = { x, y, t: 1 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[word], 2400); api.wake(); };
  /** what a thing means, said when it is touched, with a line round it. A touch where there is nothing says again how it is played */
  const tell = (word, ...pts) => { tip = { pts, t: 1 }; api.say(SAY[word], 4600); api.wake(); };
  const mean = (x, y) => { for (const i of [0, 1]) { const r = st().rails[i], s = api.s, o = ROW[i]; if ((x < 28 || x > 402) && Math.abs(y - o.bar) < 26 && r.bites.some(b => (x < 28 ? s[1 + 3 * i] + b < 0 : s[1 + 3 * i] + b > st().X))) return tell('out', [x < 28 ? 13 : 417, o.bar, 22, 40, 8]); for (const p of r.rests) if (Math.abs(x - px(p)) < 15 && Math.abs(y - (o.rest + o.star) / 2) < 26) return tell(p === r.goal ? 'goal' : 'rest', [px(p), o.rest, 34, 24]); } tell('play'); };
  const spot = (a, b) => b ? [px(dc), ROW[a].jaw] : [px(st().rails[a].fix), ROW[a].fix], bite = (a, b) => [spot(a, b)[0], ROW[a].bar + (b === ROW[a].up ? 22 : -22)];
  /** how far the carriage may go, and what stops it */
  const span = () => { const s = api.s; let lo = 0, hi = st().P; for (let i = 0; i < st().rails.length; i++) { const [x, f, h] = s.slice(1 + 3 * i, 4 + 3 * i); if (f && h) return { lo: s[0], hi: s[0], both: i }; if (h && R.by(st(), s) === i) return { lo: s[0], hi: s[0], both: i, held: 1 }; if (h) { lo = Math.max(lo, s[0] - x); hi = Math.min(hi, s[0] + st().X - x); } } return { lo, hi }; };
  const flip = (a, b) => {
    const m = [a, b], w = R.why(st(), api.s, m); glow = null; if (w) { shut[a + '' + b] = w === 'bite' ? .55 : -.45; return no(...bite(a, b), w); }
    api.commit(R.apply(st(), api.s, m)); snd.cut('hit', { len: .14, vol: .4, rate: api.s[2 + 3 * a + b] ? 1.1 : 1.5 }); shut[a + '' + b] = api.s[2 + 3 * a + b] ? -1 : 1;
  };
  const haul = to => { const was = api.s.slice(); api.commit(R.apply(st(), api.s, ['s', to])); st().rails.forEach((r, i) => { if (api.s[1 + 3 * i] === r.goal && was[1 + 3 * i] !== r.goal) snd.seal(); }); };
  const walk = b => { const w = R.why(st(), api.s, ['by', b]), h = R.by(st(), api.s); glow = null; if (w === 'same') return tell('mates', [MX(b), MY - 24, 46, 60]); if (w) return no(px(api.s[1 + 3 * h]), ROW[h].pin, w); api.commit(R.apply(st(), api.s, ['by', b])); snd.cut('hit', { len: .12, vol: .3 }); };
  const at = (x, y) => {
    if (st().mate && y > MY - 66) { for (const b of [-1, 0, 1]) if (Math.abs(x - MX(b)) < 50) return { by: b, a: b }; return null; }
    if (Math.abs(x - px(dc)) < 50 && y > 171 && y < 289) return { car: 1, a: y < 230 ? 0 : 1, x, dc };
    for (const a of [0, 1]) { const [u, v] = spot(a, 0); if (Math.abs(x - u) < 44 && Math.abs(y - v) < 26) return { a, x }; } for (const a of [0, 1]) if (Math.abs(y - ROW[a].bar) < 19 && x > L && x < E) return { bar: a, x, y }; return null;
  };
  const rush = () => { if (mv) { const { to } = mv; mv = null; dc = to; haul(to); } glow = null; };
  return {
    get idle() { return !mv; }, rush,
    /** the points a finger passes to make this move */
    way(m) { if (m[0] === 'by') return [[MX(m[1]), MY - 24]]; if (m[0] !== 's') return [spot(m[0], m[1])]; const y = CAR, x = px(dc); return [[x, y], [x + (px(m[1]) - x) / 2, y + 3], [px(m[1]), y]]; },
    sync() { mv = hold = bad = glow = tip = off = null; dc = api.s[0]; mx = MX(R.by(st(), api.s)); for (const k in shut) delete shut[k]; },
    down(x, y) { if (mv) return; tip = null; hold = at(x, y); off = hold ? null : [x, y]; told = false; },
    move(x, y) {
      if (!hold?.car) return; if (!hold.drag) { if (Math.abs(x - hold.x) < 6) return; hold.drag = true; hold.x += Math.sign(x - hold.x) * 6; glow = null; }
      const want = hold.dc + (x - hold.x) / S, { lo, hi, both, held } = span(), was = dc; dc = clamp(want, lo - .2, hi + .2); if (Math.round(was) !== Math.round(dc)) snd.cut('dull', { len: .07, vol: .22, rate: 1.7 });
      if (!told && (want < lo - .55 || want > hi + .55)) { told = true; const s = api.s, z = want < lo ? -1 : 1; if (held) no(px(s[1 + 3 * both]), ROW[both].pin, 'mate'); else if (both !== undefined) no(...bite(both, 0), 'both'); else { const i = [0, 1].find(i => s[3 + 3 * i] && (z < 0 ? s[1 + 3 * i] + lo - s[0] === 0 : s[1 + 3 * i] + hi - s[0] === st().X)); if (i !== undefined) no(px(z < 0 ? 0 : st().X), ROW[i].pin, 'end'); else no(px(dc) + z * 44, CAR, 'end'); } }
    },
    up(x, y) {
      const q = hold, o = off; hold = off = null; if (mv) return; if (o && Math.hypot(x - o[0], y - o[1]) < 14) mean(x, y); if (!q) return; if (q.drag) { const { lo, hi } = span(), to = clamp(Math.round(dc), lo, hi); if (to !== api.s[0]) { haul(to); snd.cut('hit', { len: .1, vol: .25, rate: .9 }); } return; }
      if (q.bar !== undefined) return no(clamp(q.x, L + 10, E - 10), q.y, 'bar'); const p = at(x, y); if (q.by !== undefined) return p?.by === q.by ? walk(q.by) : null; if (!p || p.a !== q.a || !!p.car !== !!q.car) return; flip(q.a, q.car ? 1 : 0);
    },
    tick(dt) {
      let live = !!glow || !!hold?.drag; for (const k in shut) { shut[k] -= Math.sign(shut[k]) * dt * 5; if (Math.abs(shut[k]) < dt * 5) delete shut[k]; live = true; }
      if (mv) { live = true; mv.k = Math.min(1, mv.k + dt / mv.len); const e = mv.k * mv.k * (3 - 2 * mv.k); dc = mv.from + (mv.to - mv.from) * e; if (mv.k >= 1) rush(); }
      if (st().mate) { const to = MX(R.by(st(), api.s)); if (mx !== to) { mx += (to - mx) * Math.min(1, dt * 9); if (Math.abs(mx - to) < .4) mx = to; live = true; } }
      if (!mv && !hold?.drag && dc !== api.s[0]) { dc += (api.s[0] - dc) * Math.min(1, dt * 16); if (Math.abs(dc - api.s[0]) < .01) dc = api.s[0]; live = true; }
      if (tip) { tip.t -= dt * .3; live = true; if (tip.t <= 0) tip = null; } if (bad) { bad.t -= dt * .9; live = true; if (bad.t <= 0) bad = null; } return live;
    },
    async play(m) { const W = t => new Promise(q => setTimeout(q, t)); glow = null; if (m[0] === 's') { mv = { from: dc, to: m[1], k: 0, len: .3 + Math.abs(m[1] - dc) * .07 }; snd.cut('creak', { len: .4, vol: .3 }); api.wake(); while (mv) await W(16); await W(120); } else { m[0] === 'by' ? walk(m[1]) : flip(...m); await W(300); } }, glow(m) { glow = m; },
    draw(g, now) {
      const night = api.night, s = api.s, cx = px(dc);
      g.save(); g.beginPath(); g.rect(L, 30, E - L, H - 60); g.clip();
      const out = [], C = pal(night), who = R.by(st(), s); if (who >= 0) { const x = px(s[1 + 3 * who]), q = ROW[who]; for (const [c, w] of [[INK, 6], ['#f6e3b4', 3]]) rope(g, [[mx, MY - 40], ...(who ? [[x, q.pin + 40]] : [[30, MY - 90], [30, q.pin]]), [x, q.pin]], c, w); }
      st().rails.forEach((r, i) => {
        const o = ROW[i], f = s[2 + 3 * i], h = s[3 + 3 * i], x = px(s[1 + 3 * i] + (h ? dc - s[0] : 0)), lo = Math.min(0, ...r.bites) , hi = Math.max(0, ...r.bites), n = hi - lo + 1, first = Math.min(14 - n, i ? 2 : 0), x0 = x + (lo - .5) * S;
        // the rod from the bar to its pin, behind all the rest
        g.lineCap = 'butt'; for (const [c, w] of [[INK, 8], [night ? '#6d7387' : '#8d8a86', 5], [night ? '#8f97ab' : '#c0bbb2', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, o.bar); g.lineTo(x, o.pin); g.stroke(); }
        if (r.goal === s[1 + 3 * i] && dc === s[0]) { g.fillStyle = 'rgba(255,236,150,.55)'; g.beginPath(); g.arc(x, o.pin, 13, 0, 7); g.fill(); } put(g, 'pin', x, o.pin, { night, w: 14, shade: 2 });
        for (const b of r.bites) put(g, 'tooth', x + b * S, o.bar + 18, { night, fy: -1, shade: 2 });
        // the bar: its left end, as many of its notches as it needs, and its right end
        const nm = 'bar' + i, W = size(nm)[0], U = CAP - S / 2; put(g, nm, x0 - U / 2, o.bar, { night, cut: [0, U], shade: 3 }); put(g, nm, x0 + n * S / 2, o.bar, { night, cut: [U + first * S, n * S], shade: 3 }); put(g, nm, x0 + n * S + U / 2, o.bar, { night, cut: [W - U, U], shade: 3 });
        for (const b of r.bites) { put(g, 'tooth', x + b * S, o.bar - 16.5, { night }); if (r.proud) { const u = x + b * S, v = o.bar + (o.up ? -24 : 26), on = r.proud.includes(b); if (on) { g.beginPath(); g.arc(u, v, 6.5, 0, 7); g.fillStyle = '#ffd84d'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); } else box(g, u, v, 23, 9, 2, night ? '#4a5266' : '#6b6762', INK, 2); } const q = Math.round(s[1 + 3 * i] + b); if (dc === s[0] && (q < 0 || q > st().X)) out.push([q < 0 ? q : q - st().X, o.bar]); }
        const F = shut[i + '0'] || 0, J = shut[i + '1'] || 0; jaw(g, 'fix', f, F, px(r.fix), o.fix, o.up ? -1 : 1, night); jaw(g, 'jaw', h, J, cx, o.jaw, o.up ? 1 : -1, night);
      });
      g.restore(); if (st().mate) { for (const b of [0, 1]) { box(g, MX(b), MY + 4, 70, 12, 6, C.wood, C.ink, 2); badge(g, b, MX(b) + 38, MY - 30, 12, C, who === b); badge(g, b, 412, ROW[b].pin, 11, C, who === b); } box(g, 215, MY + 4, 70, 12, 6, C.stone, C.ink, 2); mate(g, mx, MY, 4, C); }
      put(g, 'car', cx, CAR, { night, shade: 4 });
      // a tooth that went behind the frame: on which side, and how many places beyond
      for (const [n, y] of out) { const x = n < 0 ? 13 : 417; g.fillStyle = night ? '#1c2233' : '#f6e3b4'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.roundRect(x - 12, y - 21, 24, 42, 7); g.fill(); g.stroke(); put(g, 'tooth', x, y - 8, { night, w: 15 }); g.fillStyle = night ? '#ffe9a3' : INK; g.font = '700 15px T,Tahoma,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.abs(n), x, y + 12); }
      if (api.count === 0 && !mv && !hold && !glow && !tip && !api.busy) { ways(g, cx, CAR + 6, 0, 51, [-1, 1].filter(z => z < 0 ? s[0] > 0 : s[0] < st().P)); for (const a of [0, 1]) for (const b of [0, 1]) tap(g, ...spot(a, b)); }
      if (glow) { if (glow[0] === 's') { ring(g, cx, CAR, 98, 46, now); const x = px(glow[1]), z = Math.sign(x - cx); g.fillStyle = '#ffe14d'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, 238); g.lineTo(x - 9, 253); g.lineTo(x + 9, 253); g.closePath(); g.fill(); g.stroke(); g.setLineDash([5, 6]); g.strokeStyle = '#ffe14d'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(cx + z * 50, 246); g.lineTo(x - z * 11, 246); if ((x - cx) * z > 62) g.stroke(); g.setLineDash([]); } else if (glow[0] === 'by') ring(g, MX(glow[1]), MY - 24, 60, 64, now); else { const [x, y] = spot(...glow); ring(g, x, y, glow[1] ? 80 : 84, 45, now); } }
      if (tip) { g.globalAlpha = Math.min(1, tip.t * 4); for (const [x, y, w, h, r] of tip.pts) ring(g, x, y, w, h, now, r); g.globalAlpha = 1; }
      if (bad) spark(g, bad.x, bad.y, bad.t);
    }
  };
}
/** a jaw, open or shut. k: on its way (0 to 1 opening, 0 to -1 closing), or trying in vain */
const jaw = (g, n, on, k, x, y, fy, night) => { const a = Math.abs(k); put(g, n + on, x, y, { night, fy, shade: 3 }); if (a > .02) put(g, n + (1 - on), x, y, { night, fy, a: Math.min(1, a) }); };
export default { load, sounds: ['creak', 'dull', 'hit'], color: { day: '#c98a45', night: '#1a2036' }, top: -26, get bottom() { return H + more; }, scene, make: api => folds(make(api)) };
