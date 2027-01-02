// Tongue and wedge, painted. Every lid has a row: the lid itself over what it hides, and beside it its tongues, each over its notch. Above the tongues lie the steps of the lid, the first one lowest: a stud over every tongue that must be pressed for that step.
// A lid that lies under another has its row inside the row of that one, behind bars while the other is shut. A touch pulls a tongue; a finger carries a wedge.
import * as R from './rules.js'; import SAY from './text.js'; import { load, size, put, back, spark, ring, ways, tap, H } from './pieces.js'; import { clamp, rr } from '../../../../engines/lab/3/kit.js'; import { mate, badge, disc, mid as box, lock, pal, folds } from './hand.js';
const INK = '#3a2414', LIT = '#ffd84d', TOP = 20, RH = 143, LX = 68, CX = j => 170 + j * 68, SHELF = 512, MX = i => 130 + i * 170, MY = H + 58, TRAY = w => 107 + w * 108, RISE = 44;
// the bars stand between the notches, and on both sides of what is shown on the lid: none of them crosses a shape or a stud
const BARS = [40, 96, 204, 272, 340, 398];
const star = (g, x, y, r, fill) => { g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .42 : r; g.lineTo(x + Math.sin(q) * k, y - Math.cos(q) * k); } g.closePath(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = fill; g.fill(); };
/** which row each lid has, a lid that lies under another just below it; and where every tongue stands */
const plan = st => { const rows = []; const add = l => { rows.push(l); st.lids.forEach((q, i) => { if (q.in === l) add(i); }); }; st.lids.forEach((q, i) => { if (q.in < 0) add(i); }); const row = st.lids.map((_, l) => TOP + rows.indexOf(l) * RH), seat = st.lids.map(() => 0); return { row, col: st.tongues.map(([l]) => CX(seat[l]++)), y: st.tongues.map(([l]) => row[l] + 108) }; };
function scene(g, b, api) {
  const { st, night } = api, P = plan(st); back(g, b, night); const card = (y, h, x, w, a) => { g.fillStyle = night ? `rgba(6,8,24,${a})` : `rgba(30,12,2,${a})`; rr(g, x, y, w, h, 12); g.fill(); g.strokeStyle = night ? '#76694a' : '#b98d45'; g.lineWidth = 1.8; g.stroke(); };
  st.lids.forEach((q, l) => { if (q.in >= 0) return; const n = 1 + st.lids.filter(o => o.in === l).length; card(P.row[l] + 2, n * RH - 5, 19, 392, .34); }); st.lids.forEach((q, l) => { if (q.in >= 0) card(P.row[l] + 3, RH - 14, 25, 380, .3); });
  st.lids.forEach((q, l) => { const y = P.row[l]; g.fillStyle = night ? '#05060f' : '#160802'; rr(g, LX - 36, y + 54, 72, 74, 5); g.fill(); });
  st.tongues.forEach(([, s], t) => put(g, 'notch' + s, P.col[t], P.y[t], { night, shade: 3 }));
}
/** the glass grows downward only when a mate has to stand there */
let more = 0;
function make(api) {
  more = api.st.slit ? 72 : 0;
  const { snd } = api; let P, hs = [], pos = [], mv = null, hold = null, bad = null, glow = null, press = null, tip = null, off = null, mx = 0; const st = () => api.st, N = () => st().lids.length;
  const open = l => R.reach(st(), api.s, l), rest = l => api.s[l] === st().lids[l].steps.length, wedged = t => api.s.indexOf(t, N()) >= 0;
  /** where a wedge lies: on the shelf, in a notch, or under a lid */
  const seat = (p, w) => p === -1 ? [TRAY(w), SHELF - 33] : p >= 0 ? [P.col[p], P.y[p]] : [LX, P.row[-2 - p] + 94];
  const no = (pts, word) => { bad = { pts, t: 1 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[word], 2600); api.wake(); };
  /** what a thing means, said when it is touched, with a line round it. A touch where there is nothing says again how it is played */
  const tell = (word, ...pts) => { tip = { pts, t: 1 }; api.say(SAY[word], 4600); api.wake(); };
  const mean = (x, y) => { const l = st().lids.findIndex((_, l) => y > P.row[l] + 2 && y < P.row[l] + 52); if (l < 0 || x < 128) return tell('play'); const X = st().tongues.flatMap(([a], t) => a === l ? [P.col[t]] : []), n = st().lids[l].steps.length, a = X[0] - 36, b = X[X.length - 1] + 24; if (x > b + 20) return tell('play'); tell('step', [(a + b) / 2, P.row[l] + 42 - (n - 1) * 7.25, b - a, n * 14.5 + 4]); };
  const commit = m => { const was = api.s; api.commit(R.apply(st(), was, m)); const up = st().lids.some((_, l) => api.s[l] > was[l]), down = st().lids.some((_, l) => api.s[l] < was[l]); if (up) snd.cut('creak', { len: .5, vol: .4 }); if (down) snd.cut('dull', { len: .3, vol: .5, rate: .6, at: .18 }); if (!up && !down) snd.cut('hit', { len: .1, vol: .3 }); const calm = st().lids.findIndex((_, l) => rest(l) && was[l] !== api.s[l]); if (calm >= 0) snd.seal(); if (api.over || api.busy) return; if (down) { const l = st().lids.findIndex((_, l) => api.s[l] < was[l]); tell('drop', [LX, P.row[l] + 91, 86, 84]); } else if (calm >= 0) tell('set', [LX, P.row[calm] + 47, 86, 84]); };
  const pull = t => {
    const m = ['p', t], w = R.why(st(), api.s, m), l = st().tongues[t][0]; glow = null; press = { t, k: 1 }; if (!w) return commit(m);
    if (w === 'slips') { hs[l] = Math.min(st().lids[l].steps.length, api.s[l] + 1) - .15; return no([[LX, P.row[l] + 128]], w); } if (w !== 'tongue') return no([[P.col[t], P.y[t] - 42]], w);
    const S = st().lids[l].steps[api.s[l]]; hs[l] = api.s[l] + .18; no(S.includes(t) ? S.filter(u => u !== t && !wedged(u)).map(u => [P.col[u], P.y[u] - 42]) : [[P.col[t], P.y[t] - 42]], w);
  };
  const notch = (x, y, r = 34) => { let b = -1, d = r; st().tongues.forEach((_, t) => { const e = Math.min(Math.hypot(x - P.col[t], y - P.y[t]), Math.hypot(x - P.col[t], y - P.y[t] + 36) + 6); if (e < d) { d = e; b = t; } }); return b; };
  const grab = (x, y) => { let b = -1, d = 38; st().wedges.forEach((_, w) => { const p = api.s[N() + w], [u, v] = seat(p, w); if (p < -1 && !(api.s[-2 - p] && open(-2 - p))) return; const e = Math.hypot(x - u, (y - v) * (p < 0 ? .75 : 1)); if (e < d) { d = e; b = w; } }); return b; };
  const rush = () => { if (mv) { const { m } = mv; mv = null; commit(m); pos[m[0]] = seat(m[1], m[0]); } glow = null; };
  return {
    get idle() { return !mv; }, rush,
    way([a, b]) { if (a === 'by') return [[MX(b), MY - 24]]; if (a === 'p') return [[P.col[b], P.y[b] - (wedged(b) ? 0 : 20)]]; const p = seat(api.s[N() + a], a), q = seat(b, a); return [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q]; },
    sync(all) { P = plan(st()); mv = hold = bad = glow = press = tip = off = null; if (all || !hs.length) hs = st().lids.map((_, l) => api.s[l]); pos = st().wedges.map((_, w) => seat(api.s[N() + w], w)); mx = MX(api.s[api.s.length - 1]); },
    down(x, y) { if (mv) return; tip = off = null; if (st().slit && y > H) { const b = [0, 1].find(b => Math.abs(x - MX(b)) < 60); hold = b === undefined ? null : { w: -1, t: -1, by: b, x, y }; return; } const w = grab(x, y), t = notch(x, y); if (w >= 0) hold = { w, t: api.s[N() + w] >= 0 ? api.s[N() + w] : -1, x, y }; else if (t >= 0) hold = { w: -1, t, x, y }; else { const l = st().lids.findIndex((_, l) => Math.abs(x - LX) < 42 && y > P.row[l] && y < P.row[l] + 134); if (l >= 0) hold = { w: -1, t: -1, l, x, y }; else off = [x, y]; } },
    move(x, y) { if (!hold || hold.w < 0) return; if (!hold.on) { if (Math.hypot(x - hold.x, y - hold.y) < 8) return; hold.on = true; glow = null; snd.cut('hit', { len: .06, vol: .2, rate: 1.7 }); } pos[hold.w] = [x, y - 16]; hold.over = notch(x, y - 10, 40); },
    up(x, y) {
      const q = hold, o = off; hold = off = null; if (mv) return; if (o && Math.hypot(x - o[0], y - o[1]) < 14) mean(x, y); if (!q) return; if (q.by !== undefined) { if (Math.hypot(x - q.x, y - q.y) > 40) return; glow = null; if (R.why(st(), api.s, ['by', q.by])) return tell('mate', [MX(q.by), MY - 24, 46, 60]); api.commit(R.apply(st(), api.s, ['by', q.by])); snd.cut('hit', { len: .12, vol: .3 }); return; } if (q.on) { const w = q.w, was = api.s[N() + w], n = notch(x, y - 10, 40), to = n >= 0 ? n : y > SHELF - 74 ? -1 : was; if (to === was) return; const e = R.why(st(), api.s, [w, to]); if (e) return e === 'same' ? null : no([[...seat(to, w)]], e); return commit([w, to]); }
      if (q.t >= 0 && Math.hypot(x - q.x, y - q.y) < 40) return pull(q.t); if (q.l !== undefined) no([[LX, P.row[q.l] + 128]], !open(q.l) ? 'shut' : rest(q.l) ? 'rests' : !api.s[q.l] && api.s.indexOf(-2 - q.l, N()) >= 0 ? 'hid' : 'lid');
    },
    tick(dt) {
      let live = !!glow || !!hold?.on; if (st().slit) { const to = MX(api.s[api.s.length - 1]); if (mx !== to) { mx += (to - mx) * Math.min(1, dt * 9); if (Math.abs(mx - to) < .4) mx = to; live = true; } } if (mv) { live = true; mv.k = Math.min(1, mv.k + dt / .42); const e = mv.k * mv.k * (3 - 2 * mv.k); pos[mv.m[0]] = [mv.a[0] + (mv.b[0] - mv.a[0]) * e, mv.a[1] + (mv.b[1] - mv.a[1]) * e - Math.sin(e * Math.PI) * 26]; if (mv.k >= 1) rush(); }
      st().lids.forEach((_, l) => { const to = api.s[l]; if (hs[l] === to) return; const v = to > hs[l] ? 4.5 : 9; hs[l] += clamp(to - hs[l], -v * dt, v * dt); if (Math.abs(hs[l] - to) < .005) hs[l] = to; live = true; });
      st().wedges.forEach((_, w) => { if (hold?.on && hold.w === w || mv?.m[0] === w) return; const q = seat(api.s[N() + w], w), p = pos[w]; if (p[0] === q[0] && p[1] === q[1]) return; const k = Math.min(1, dt * 14); pos[w] = Math.hypot(p[0] - q[0], p[1] - q[1]) < .4 ? q : [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; live = true; });
      if (press) { press.k -= dt * 2.2; live = true; if (press.k <= 0) press = null; } if (tip) { tip.t -= dt * .3; live = true; if (tip.t <= 0) tip = null; } if (bad) { bad.t -= dt * .9; live = true; if (bad.t <= 0) bad = null; } return live;
    },
    async play(m) { const W = t => new Promise(q => setTimeout(q, t)); glow = null; if (m[0] === 'by') { api.commit(R.apply(st(), api.s, m)); await W(500); } else if (m[0] === 'p') { pull(m[1]); api.wake(); await W(620); } else { const [w, to] = m; mv = { m, k: 0, a: seat(api.s[N() + w], w), b: seat(to, w) }; api.wake(); while (mv) await W(16); await W(260); } }, glow(m) { glow = m; },
    draw(g, now) {
      const s = st(), night = api.night, S = api.s, o = { night };
      s.tongues.forEach(([l], t) => { const x = P.col[t], y = P.y[t], on = wedged(t), k = press?.t === t ? Math.min(1, press.k * 2) : 0; g.save(); g.beginPath(); g.rect(x - 34, y - 62, 68, 40); g.clip(); put(g, on || k > .4 ? 'bolt1' : 'bolt0', x, on || k > .4 ? y - 30 : y - 43 + k * 8, { ...o, r: -Math.PI / 2, shade: 2 }); g.restore(); });
      s.lids.forEach((q, l) => {
        const y = P.row[l], n = q.steps.length, h = hs[l], mine = s.tongues.flatMap(([a], t) => a === l ? [t] : []);
        // the steps
        q.steps.forEach((need, i) => {
          const v = y + 42 - i * 14.5, past = S[l] > i, next = S[l] === i, X = mine.map(t => P.col[t]); g.lineCap = 'round'; g.strokeStyle = past ? 'rgba(255,216,77,.55)' : next ? (night ? '#d9cba0' : '#f8e2b0') : (night ? 'rgba(214,204,172,.5)' : 'rgba(248,226,176,.36)'); g.lineWidth = next ? 3.4 : 2; g.beginPath(); g.moveTo(X[0] - 21, v); g.lineTo(X[X.length - 1] + 21, v); g.stroke();
          g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(X[0] - 33, v + 4); g.lineTo(X[0] - 28, v - 5); g.lineTo(X[0] - 23, v + 4); g.closePath(); g.fill();
          for (const t of need) { const on = past || wedged(t) && next; g.fillStyle = on ? LIT : next ? (night ? '#f0e2b8' : '#fff1d2') : (night ? '#b8ad84' : '#c9a878'); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(P.col[t], v, next ? 6.6 : 5.4, 0, 7); g.fill(); g.stroke(); }
        });
        // the lid over its hollow
        const up = RISE * h / n, ly = y + 91 - up, done = S[l] === n && h === n; put(g, 'lid' + (q.in >= 0 ? 2 : l === 0 ? 0 : 1), LX, ly, { ...o, w: 82, h: 80, shade: 4 }); if (s.need.includes(l)) star(g, LX, ly - 21, 11.5, done ? '#fff3b0' : night ? '#d8c27a' : '#ffe9a3');
        g.strokeStyle = night ? 'rgba(230,214,170,.5)' : 'rgba(255,236,190,.7)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= n; i++) { const v = y + 131 - RISE * i / n; g.moveTo(LX - 46, v); g.lineTo(LX - (i === n ? 37 : 41), v); } g.stroke();
        put(g, done ? 'prop1' : 'prop0', LX + 50, y + (done ? 114 : 124), { ...o, shade: 2 });
      });
      s.wedges.forEach(([k], w) => { if (hold?.on && hold.w === w || mv?.m[0] === w) return; const p = S[N() + w], [x, y] = pos[w]; if (p >= 0 && Math.hypot(x - P.col[p], y - P.y[p]) < 14) put(g, 'head' + k, x, y - (k === 1 ? 2 : k === 2 ? 1 : 0), { ...o, w: k === 2 ? 39 : 36, shade: 3 }); else if (p < -1 && !(S[-2 - p] && open(-2 - p))) { const v = P.row[-2 - p] + 105 - RISE * hs[-2 - p] / s.lids[-2 - p].steps.length; g.fillStyle = night ? 'rgba(6,8,24,.62)' : 'rgba(255,240,205,.82)'; g.beginPath(); g.arc(LX, v, 18, 0, 7); g.fill(); put(g, 'wedge' + k, LX, v, { night, w: 16 }); } else put(g, 'wedge' + k, x, y, { ...o, w: p < -1 ? 25 : undefined, shade: 3 }); });
      // the second showing: a ring on a notch and the lid that opens it wear one sign. The third: two notches behind slits
      const C = pal(night); if (s.ring) { const [t, l] = s.ring, x = P.col[t], y = P.y[t], free = S[l] === s.lids[l].steps.length; disc(g, x, y, 27, null, INK, 7); disc(g, x, y, 27, null, free ? '#9fb0b6' : LIT, 3.6); badge(g, 5, x + 25, y + 20, 10, C, free); if (!free) lock(g, x - 24, y + 18, 9, C); badge(g, 5, LX - 27, P.row[l] + 64, 11, C, free); }
      if (s.slit) { const at = S[S.length - 1]; s.slit.forEach((t, b) => { const x = P.col[t], y = P.y[t], on = at === b; for (const z of [-1, 1]) { const u = x + z * (on ? 27 : 9); box(g, u, y, 9, 50, 3, on ? '#d8b25a' : '#87827c', INK, 2.2); } badge(g, b, x - 27, y - 22, 10, C, on); }); for (const b of [0, 1]) { box(g, MX(b), MY + 4, 76, 12, 6, C.wood, C.ink, 2); badge(g, b, MX(b) + 42, MY - 28, 12, C, at === b); } mate(g, mx, MY, 1, C); }
      // what lies under a shut lid is behind bars
      s.lids.forEach((q, l) => { if (q.in < 0) return; const k = 1 - clamp(hs[q.in] * 1.4, 0, 1); if (k < .02) return; const y = P.row[l] + 3, h = RH - 14; g.save(); g.beginPath(); g.roundRect(25, y, 380, h, 12); g.clip(); g.fillStyle = `rgba(10,4,2,${(night ? .06 : .22) * k})`; g.fillRect(25, y, 380, h); g.translate(0, -h * (1 - k)); for (const x of BARS) { for (const [c, u] of [[INK, 7], [night ? '#7c859c' : '#87827c', 4.4], [night ? '#a7b0c6' : '#b9b3aa', 1.4]]) { g.strokeStyle = c; g.lineWidth = u; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x, y + h + 2); g.stroke(); } } g.restore(); });
      if (hold?.on) { const [k] = s.wedges[hold.w], [x, y] = pos[hold.w]; if (hold.over >= 0) ring(g, P.col[hold.over], P.y[hold.over], 48, 48, now); put(g, 'wedge' + k, x, y, { ...o, shade: 9 }); } if (mv) put(g, 'wedge' + s.wedges[mv.m[0]][0], ...pos[mv.m[0]], { ...o, shade: 9 });
      if (api.count === 0 && !mv && !hold && !glow && !tip && !api.busy) { s.tongues.forEach(([l], t) => { if (open(l) && !wedged(t)) tap(g, P.col[t], P.y[t] - 44); }); s.wedges.forEach((_, w) => { if (S[N() + w] === -1) ways(g, TRAY(w) + 32, SHELF - 38, Math.PI / 2, 0, [-1]); }); }
      if (glow) { const [a, b] = glow; if (a === 'by') ring(g, MX(b), MY - 24, 60, 64, now); else if (a === 'p') ring(g, P.col[b], P.y[b] - 38, 44, 40, now); else { const [x, y] = pos[a], [u, v] = seat(b, a); ring(g, x, y, api.s[N() + a] >= 0 ? 48 : 38, api.s[N() + a] >= 0 ? 48 : 70, now); if (b >= 0) ring(g, u, v, 48, 48, now); else ring(g, u, v, 50, 72, now, 24); } }
      if (tip) { g.globalAlpha = Math.min(1, tip.t * 4); for (const [x, y, w, h, r] of tip.pts) ring(g, x, y, w, h, now, r); g.globalAlpha = 1; }
      if (bad) for (const [x, y] of bad.pts) spark(g, x, y, bad.t);
    }
  };
}
export default { load, sounds: ['creak', 'dull', 'hit'], color: { day: '#5d2f14', night: '#14162a' }, top: -26, get bottom() { return H + more; }, scene, make: api => folds(make(api)) };
