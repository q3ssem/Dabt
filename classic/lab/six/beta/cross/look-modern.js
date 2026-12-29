// The market crossing seen from its roofs. Cars stand in their streets with their faces to the crossing; each street has a board with the car that lives there.
import * as R from './rules.js'; import MAP from './pieces.js'; import { loader } from '../../engines/lab/2/art.js'; import { art, pic } from '../../engines/ink/2.js'; import * as ink from '../../engines/ink/1.js'; import { halo } from '../../engines/ink/3.js';
const N = 0, W = 1, E = 2, S = 3;
// each street: which way it leaves its crossing, the crossing, the places from the far end, the board
const line = (way, x, y, n, d) => Array.from({ length: n }, (_, i) => { const k = 71 + (n - 1 - i) * d; return way === N ? [x, y - k] : way === S ? [x, y + k] : way === W ? [x - k, y] : [x + k, y]; });
const plan = st => st.map === 1
  ? [{ way: N, x: 215, y: 432, d: 60, board: [294, 292] }, { way: W, x: 215, y: 432, d: 57, board: [44, 366] }, { way: E, x: 215, y: 432, d: 57, board: [386, 366] }, { way: S, x: 215, y: 432, d: 60, board: [294, 636] }].map((q, i) => ({ ...q, at: line(q.way, q.x, q.y, st.cap[i], q.d) }))
  : [{ way: N, x: 215, y: 322, d: 54, board: [294, 212] }, { way: W, x: 215, y: 322, d: 57, board: [44, 256] }, { way: E, x: 215, y: 322, d: 57, board: [386, 256] }, { way: S, x: 215, y: 542, d: 54, board: [294, 664] }, { way: W, x: 215, y: 542, d: 57, board: [44, 608] }, { way: E, x: 215, y: 542, d: 57, board: [386, 608] }, { way: S, x: 215, y: 322, pass: 1, at: [[215, 432]] }].map((q, i) => ({ ...q, at: q.at || line(q.way, q.x, q.y, st.cap[i], q.d) }));
const plans = new WeakMap(), P = st => { let p = plans.get(st); if (!p) plans.set(st, p = plan(st)); return p; };
// how a car looks when it goes some way: the front coming down, the back going up, the side
const view = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? ['s', dx > 0 ? 1 : -1] : [dy > 0 ? 'f' : 'b', 1]);
const face = q => (q.pass ? ['f', 1] : q.way === N ? ['f', 1] : q.way === S ? ['b', 1] : ['s', q.way === W ? 1 : -1]);
function car(g, k, [v, f], x, y, { night = 0, s = 1, lift = 0 } = {}) { const n = v + k, i = art[n], w = i.width / 3 * s, h = i.height / 3 * s; g.save(); g.fillStyle = 'rgba(40,14,10,.32)'; g.beginPath(); g.ellipse(x, y + h * .42 + lift, w * .5, 7, 0, 0, 7); g.fill(); g.translate(x, y - lift); g.scale(f, 1); pic(g, n, 0, 0, w, h, { night }); if (night) { ink.glow(g, v === 's' ? w * .5 : 0, h * .14, v === 'f' ? 26 : 14, v === 'b' ? .12 : .4); } g.restore(); }
function scene(g, b, api) {
  const st = api.st, nt = api.night, i = art[(st.map === 1 ? 'bg_' : 'bg2_') + (nt ? 'night' : 'day')];
  for (let u = Math.floor(b.x / 430); u * 430 < b.x + b.w; u++) for (let v = Math.floor(b.y / 932); v * 932 < b.y + b.h; v++) { const X = u & 1, Y = v & 1; g.save(); g.translate((u + (X ? 1 : 0)) * 430, (v + (Y ? 1 : 0)) * 932); g.scale(X ? -1 : 1, Y ? -1 : 1); g.drawImage(i, 0, 0, 430.4, 932.4); g.restore(); }
  P(st).forEach((q, j) => { // the places, chalked on the road
    for (const [x, y] of q.at) { if (q.pass) { g.fillStyle = 'rgba(70,30,20,.16)'; g.beginPath(); g.roundRect(x - 25, y - 25, 50, 50, 9); g.fill(); } g.beginPath(); g.roundRect(x - 25, y - (q.way === W || q.way === E ? 24 : 25), 50, q.way === W || q.way === E ? 48 : 50, 9); g.setLineDash([7, 7]); g.lineWidth = 2; g.strokeStyle = nt ? 'rgba(200,214,255,.4)' : 'rgba(255,246,226,.8)'; g.stroke(); g.setLineDash([]); }
    if (st.go[j] >= 0) { const [x, y] = q.board; pic(g, 'plaque', x, y, 74, 48, { night: nt ? .2 : 0, lift: 4 }); pic(g, 's' + st.go[j], x, y, null, st.go[j] === 3 ? 31 : 29, { night: nt ? .1 : 0 }); }
  });
}
function make(api) {
  const { snd } = api; let hold = null, sel = -1, trip = null, bad = null, glow = null;
  const st = () => api.st, streets = () => P(st());
  const hit = (x, y) => { let b = -1, d = 1e9; streets().forEach((q, i) => { const L = q.at, a = L[0], z = L[L.length - 1], h = q.way === W || q.way === E, x0 = Math.min(a[0], z[0]) - (h ? 40 : 46), x1 = Math.max(a[0], z[0]) + (h ? 40 : 46), y0 = Math.min(a[1], z[1]) - (h ? 46 : 34), y1 = Math.max(a[1], z[1]) + (h ? 46 : 34); if (x < x0 || x > x1 || y < y0 || y > y1) return; const e = Math.hypot(x - (x0 + x1) / 2, y - (y0 + y1) / 2); if (e < d) { d = e; b = i; } }); if (b < 0) streets().forEach((q, i) => { if (st().go[i] >= 0 && Math.abs(x - q.board[0]) < 40 && Math.abs(y - q.board[1]) < 28) b = i; }); return b; };
  // the row as it stands: the last car is at the mouth, so rows fill from the far end
  const spot = (i, k) => streets()[i].at[k];
  const no = (i, w) => { bad = { i, t: 1 }; snd.cut('dull', { len: .2, vol: .45, rate: .7 }); api.say(api.word(w), 2400); api.wake(); };
  const road = (a, b, s) => { const p = streets(), F = R.front(st(), s, a, b), o = [spot(a, F)]; const mid = i => [p[i].x, p[i].y]; const ca = a === R.PASS ? (R.side(st(), b) === 1 ? mid(1) : mid(4)) : mid(a), cb = b === R.PASS ? (R.side(st(), a) === 1 ? mid(1) : mid(4)) : mid(b); o.push(ca); if (cb[1] !== ca[1]) o.push(cb); const to = s[b].length; o.push(spot(b, b === R.PASS && R.side(st(), a) === 1 ? 0 : to)); return o; };
  const go = (a, b, from) => {
    const s = api.s; if (!s[a].length) return no(a, 'empty'); if (!R.near(st(), a, b)) return no(b, 'far'); if (s[b].length >= st().cap[b]) return no(b, b === R.PASS ? 'pass' : 'full');
    const L = road(a, b, s); if (from) L[0] = from; let len = 0; const seg = L.slice(1).map((p, i) => { const l = Math.hypot(p[0] - L[i][0], p[1] - L[i][1]); len += l; return l; });
    trip = { a, b, k: s[a][R.front(st(), s, a, b)], L, seg, len, d: 0 }; sel = -1; glow = null; snd.cut('scrape', { len: .5, vol: .22, rate: .7, low: 1400 }); api.commit(R.apply(st(), s, [a, b])); api.wake();
  };
  const land = () => { const { b } = trip; trip = null; snd.cut('hit', { len: .12, vol: .25, rate: .8 }); if (R.home(st(), api.s, b) && api.s[b].length === R.done(st())[b].length) snd.seal(); };
  return {
    get idle() { return !trip; }, way([a, b]) { const s = api.s, F = R.front(st(), s, a, b); return [spot(a, F), streets()[b].at[Math.floor(streets()[b].at.length / 2)]]; },
    sync() { hold = trip = bad = glow = null; sel = -1; }, rush() { if (trip) land(); glow = null; },
    down(x, y) { if (trip) land(); const i = hit(x, y); if (i < 0) { sel = -1; return; } hold = { i, x, y, X: x, Y: y, go: false }; },
    move(x, y) { if (!hold) return; hold.X = x; hold.Y = y; if (!hold.go && Math.hypot(x - hold.x, y - hold.y) > 12) { if (!api.s[hold.i].length) { hold = null; return; } hold.go = true; sel = -1; snd.cut('click', { len: .1, vol: .3 }); } },
    up(x, y) { const h = hold; hold = null; if (!h) return; const i = hit(x, y); if (h.go) { if (i >= 0 && i !== h.i) go(h.i, i); return; } if (sel >= 0 && sel !== i) { const a = sel; sel = -1; return go(a, i); } if (sel === i) { sel = -1; return; } if (!api.s[i].length) return no(i, 'empty'); sel = i; snd.cut('click', { len: .1, vol: .3 }); },
    tick(dt) { let live = !!hold || !!glow || sel >= 0; if (trip) { live = true; trip.d += dt * 430; if (trip.d >= trip.len) land(); } if (bad) { live = true; if ((bad.t -= dt * 1.4) <= 0) bad = null; } return live; },
    async play([a, b]) { go(a, b); while (trip) await new Promise(r => setTimeout(r, 16)); }, glow(m) { glow = m; api.say(api.word('this'), 3200); },
    draw(g, now) {
      const s = api.s, p = streets(), night = api.night ? .3 : 0, beat = .55 + .45 * Math.sin(now / 200), all = [];
      const box = (i, c, a) => { const L = p[i].at, A = L[0], Z = L[L.length - 1], h = p[i].way === W || p[i].way === E; halo(g, (A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2, Math.abs(A[0] - Z[0]) + (h ? 56 : 60), Math.abs(A[1] - Z[1]) + (h ? 60 : 56), { c, a }); };
      const from = hold?.go ? hold.i : sel; if (from >= 0) p.forEach((_, i) => { if (R.can(st(), s, [from, i])) box(i, '#8fe0b4', .5 + .3 * beat); }); if (glow) box(glow[1], '#ffd84d', beat); if (bad) box(bad.i, '#e2482c', Math.min(1, bad.t * 2));
      s.forEach((r, i) => r.forEach((k, j) => { if (trip && trip.b === i && j === (i === R.PASS ? r.length - 1 : r.length - 1)) return; const [x, y] = spot(i, j), out = j === (from >= 0 ? r.length - 1 : -1) && i === from; all.push({ k, v: face(p[i]), x, y, up: out || (glow && glow[0] === i && j === r.length - 1), drag: hold?.go && out }); }));
      if (trip) { let d = trip.d, i = 0; while (i < trip.seg.length - 1 && d > trip.seg[i]) d -= trip.seg[i++]; const A = trip.L[i], Z = trip.L[i + 1], q = Math.min(1, d / (trip.seg[i] || 1)); all.push({ k: trip.k, v: view(Z[0] - A[0], Z[1] - A[1]), x: A[0] + (Z[0] - A[0]) * q, y: A[1] + (Z[1] - A[1]) * q }); }
      all.sort((a, b) => a.y - b.y); for (const c of all) if (!c.drag) car(g, c.k, c.v, c.x, c.y, { night, lift: c.up ? 5 + 3 * beat : 0 });
      const c = all.find(c => c.drag); if (c) { g.save(); g.globalAlpha = .35; car(g, c.k, c.v, c.x, c.y, { night }); g.restore(); car(g, c.k, c.v, hold.X, hold.Y - 26, { night, s: 1.12, lift: 6 }); }
    }
  };
}
export default { load: loader(MAP, [], ['bg', 'bg2']), rev: 20, wait: 1100, sounds: ['dull', 'scrape', 'click', 'hit'], color: { day: '#e7b98f', night: '#2c3358' }, top: 176, bottom: 712, scene, make };
