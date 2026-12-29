// A loom on the wall with places for the cloth, and strips of woven marks on the table under it. Everything runs from right to left, and the second row goes on where the first one ends.
import * as R from './rules.js'; import MAP from './pieces.js'; import { art, load, pic, ground } from '../../engines/ink/2.js'; import * as ink from '../../engines/ink/1.js'; import { halo, slice } from '../../engines/ink/3.js';
const N = 8, C = 42, H = 53, X0 = 215 + N * C / 2, ROWS = [318, 398], c = 35, h = 44;
const at = i => [X0 - (i % N + .5) * C, ROWS[i / N | 0]];
// the edge after n marks: at the end of a row, not at the start of the next
const edge = n => { const i = n - 1; return [X0 - (i % N + 1) * C, ROWS[i / N | 0]]; };
const HOME = (st, i) => { const two = st.strips.length > 4, k = two ? i >> 1 : i, x = two ? (i & 1 ? 202 : 411) : 215 + st.strips[i].length * c / 2; return [x, (two ? 534 : 522) + k * (two ? 74 : 62)]; };
const cell = (g, m, x, y, w, k, o) => pic(g, m, x, y, w, k, o);
const strip = (g, t, x, y, o = {}, w = c, k = h) => { g.save(); g.globalAlpha *= o.a ?? 1; if (o.lift) { g.fillStyle = 'rgba(40,14,6,.34)'; g.fillRect(x - t.length * w - 2, y - k / 2 + o.lift, t.length * w + 4, k); } pic(g, 'fr', x + 4, y, 9, k + 5, { night: o.night }); pic(g, 'fl', x - t.length * w - 4, y, 9, k + 5, { night: o.night });[...t].forEach((m, i) => cell(g, m, x - (i + .5) * w, y, w - 1, k, { night: o.night })); g.restore(); };
function scene(g, b, api) {
  const st = api.st, nt = api.night, night = nt ? .18 : 0; ground(g, b, nt); const rows = st.end > N ? 2 : 1, y0 = ROWS[0] - H / 2 - 26, y1 = ROWS[rows - 1] + H / 2 + 26; slice(g, 'loom', 215 - N * C / 2 - 33, y0 - 6, N * C + 66, y1 - y0 + 12, 58, 40, { night });
  for (let i = 0; i < st.end; i++) { const [x, y] = at(i); g.beginPath(); g.roundRect(x - C / 2 + 1.5, y - H / 2, C - 3, H, 6); g.fillStyle = nt ? 'rgba(30,22,50,.55)' : 'rgba(96,52,24,.42)'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = nt ? 'rgba(220,200,240,.35)' : 'rgba(255,240,210,.8)'; g.stroke(); }
  st.strips.forEach((t, i) => { const [x, y] = HOME(st, i); g.beginPath(); g.roundRect(x - t.length * c - 9, y - h / 2 - 4, t.length * c + 18, h + 8, 7); g.fillStyle = 'rgba(40,16,4,.24)'; g.fill(); });
}
function make(api) {
  const { snd } = api; let hold = null, fly = null, bad = null, glow = -1, down = null;
  const st = () => api.st, used = i => api.s.some(x => x[0] === i), end = s => R.ends(st(), s).pop() || 0, legal = i => R.laps(R.cloth(st(), api.s), st().strips[i]).filter(k => !R.why(st(), api.s, [i, k])).sort((a, b) => b - a);
  const reason = i => { const L = R.laps(R.cloth(st(), api.s), st().strips[i]); return !L.length ? 'no' : L.map(k => R.why(st(), api.s, [i, k])).includes('pin') ? 'pin' : 'long'; };
  const no = (i, w) => { bad = { i, t: 1 }; snd.cut('dull', { len: .2, vol: .45, rate: .7 }); api.say(api.word(w), 2800); api.wake(); };
  const lay = (m, from) => { glow = -1; fly = { m, from: from || HOME(st(), m[0]), k: 0 }; api.wake(); };
  const land = () => { const { m, tag } = fly; fly = null; snd.cut('dull', { len: .2, vol: .5, rate: 1.2 }); snd.cut('scrape', { len: .2, vol: .2, rate: 1.7 }); if (m[1]) snd.tone(440 + m[1] * 70, .3, .1, .06); api.commit(R.apply(st(), api.s, m), 'l' + api.s.length); if (!api.busy && !api.over && !R.moves(st(), api.s).length && !R.won(st(), api.s)) api.say(api.word('stop'), 3200); };
  // under the finger: the lap whose first mark is nearest
  const best = (i, x, y) => { const L = legal(i), n = end(api.s); if (!L.length) return null; return L.map(k => { const [u, v] = at(n - k); return [Math.hypot(u + C / 2 - x, (v - y) * .8), k]; }).sort((a, b) => a[0] - b[0])[0][1]; };
  const pick = (x, y) => st().strips.findIndex((t, i) => { const [u, v] = HOME(st(), i); return !used(i) && x < u + 10 && x > u - t.length * c - 10 && Math.abs(y - v) < 31; });
  const over = (x, y) => y < 462 && y > 268;
  return {
    get idle() { return !fly; }, way([i, k]) { const [x, y] = HOME(st(), i), [u, v] = at(end(api.s) - k); return [[x - 20, y], [215, 480], [u + C / 2 - 20, v + 44]]; }, sync() { hold = fly = bad = null; glow = -1; }, rush() { if (fly) land(); glow = -1; },
    down(x, y) { if (fly) land(); const i = pick(x, y); if (i >= 0) { const [u, v] = HOME(st(), i); hold = { i, dx: u - x, x, y, X: x, Y: y, go: false }; } else down = [x, y]; },
    move(x, y) { if (!hold) return; hold.x = x; hold.y = y; if (!hold.go && Math.hypot(x - hold.X, y - hold.Y) > 9) { hold.go = true; glow = -1; snd.cut('click', { len: .1, vol: .3 }); } },
    up(x, y) { const q = hold; hold = null; if (q) { const X = x + q.dx, Y = y - 44; if (q.go && !over(x, Y)) return; const k = q.go ? best(q.i, X, Y) : legal(q.i)[0] ?? null; if (k === null) return no(q.i, reason(q.i)); return lay([q.i, k], q.go ? [X, Y] : null); }
      // a touch on the last strip gives it the next lap
      if (down && Math.hypot(x - down[0], y - down[1]) < 16 && api.s.length > 1 && over(x, y)) { const s = api.s.slice(0, -1), [i, k] = api.s[api.s.length - 1], n = end(api.s), a = n - st().strips[i].length, p = Array.from({ length: n }, (_, j) => j).find(j => { const [u, v] = at(j); return Math.abs(x - u) < C / 2 && Math.abs(y - v) < H / 2 + 6; }); if (p !== undefined && p >= a) { const L = R.laps(R.cloth(st(), s), st().strips[i]).filter(q => !R.why(st(), s, [i, q])).sort((a, b) => b - a); if (L.length < 2) { api.say(api.word('one'), 2200); } else { snd.cut('click', { len: .12, vol: .4 }); api.commit([...s, [i, L[(L.indexOf(k) + 1) % L.length]]], 'l' + s.length); } } } down = null; },
    tick(dt) { let live = !!hold || glow >= 0; if (fly) { live = true; if ((fly.k += dt * 4) >= 1) land(); } if (bad) { live = true; if ((bad.t -= dt * 1.4) <= 0) bad = null; } return live; },
    async play(m) { lay(m); while (fly) await new Promise(r => setTimeout(r, 16)); await new Promise(r => setTimeout(r, 260)); }, glow(m) { if (m.back) return api.say(api.word('back', m.back), 4200); glow = m.m[0]; api.say(api.word('next'), 3000); },
    draw(g, now) {
      const S = st(), s = api.s, t = R.cloth(S, s), E = R.ends(S, s), nt = api.night, night = nt ? .14 : 0, beat = .55 + .45 * Math.sin(now / 200);
      [...t].forEach((m, i) => { const [x, y] = at(i); cell(g, m, x, y, C - 1, H, { night }); }); s.forEach(([i, k], j) => { for (let q = 0; q < k; q++) { const [x, y] = at(E[j - 1] - k + q); pic(g, 'cross', x, y + H / 2 - 7, 15); } });
      if (s.length > 1) { const n = E[E.length - 1], L = S.strips[s[s.length - 1][0]].length; for (let q = n - L; q < n; q++) { const [x, y] = at(q); g.fillStyle = '#ffe08a'; g.fillRect(x - C / 2 + 2, y - H / 2 - 4, C - 4, 3.5); } }
      for (const p of S.pins) { const [x, y] = edge(p), ok = E.includes(p); pic(g, ok ? 'tied' : 'pin', x, y - 8, 15, 72, { night, lift: 2 }); }
      const [ex, ey] = edge(S.end), full = t.length === S.end; pic(g, full ? 'shut' : 'open', ex - 7, ey, 22, 68, { night, lift: 3 });
      S.strips.forEach((q, i) => { if (used(i) || fly?.m[0] === i || (hold?.go && hold.i === i)) return; const [x, y] = HOME(S, i), k = bad?.i === i ? Math.sin(now / 24) * 4 * bad.t : 0; strip(g, q, x + (api.calm.matches ? 0 : k), y, { night, lift: 3 }); if (glow === i || bad?.i === i) halo(g, x - q.length * c / 2, y, q.length * c + 16, h + 12, { c: bad?.i === i ? '#e2482c' : '#ffd84d', a: bad?.i === i ? Math.min(1, bad.t * 2) : beat, r: 8 }); });
      if (hold?.go) { const X = hold.x + hold.dx, Y = hold.y - 44, k = over(hold.x, Y) ? best(hold.i, X, Y) : null, q = S.strips[hold.i]; if (k !== null) { const n = t.length - k;[...q].forEach((m, j) => { const [x, y] = at(n + j); if (j >= k) cell(g, m, x, y, C - 1, H, { a: .5 }); halo(g, x, y, C - 4, H - 2, { c: j < k ? '#ffd84d' : '#8fe0b4', r: 6, w: 3 }); }); } strip(g, q, X, Y, { night, lift: 7, a: .88 }, c * 1.08, h * 1.08); }
      if (fly) { const [i, k] = fly.m, e = fly.k * (2 - fly.k), [u, v] = at(t.length - k), x = fly.from[0] + (u + C / 2 - fly.from[0]) * e, y = fly.from[1] + (v - fly.from[1]) * e; strip(g, S.strips[i], x, y, { night, lift: 6 }, c + (C - c) * e, h + (H - h) * e); }
    }
  };
}
export default { load: load(MAP), rev: 20, wait: 1200, sounds: ['dull', 'scrape', 'click'], color: { day: '#e8a468', night: '#5b4a5c' }, top: 236, bottom: 756, scene, make };
