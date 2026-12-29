// The printer's table: sheets with faint flowers in a wooden bed, and four corner stamps to press on them.
import * as R from './rules.js'; import MAP from './pieces.js'; import { art, load, pic, ground, tint } from '../../engines/ink/2.js'; import * as ink from '../../engines/ink/1.js'; import { halo, slice } from '../../engines/ink/3.js';
const TRAY = [62, 164, 266, 368], TY = 706;
const lay = st => { const c = Math.min(62, 356 / st.w, 356 / st.h), x0 = 215 - st.w * c / 2, y0 = 440 - st.h * c / 2; return { c, x0, y0, xy: p => [x0 + (p % st.w + .5) * c, y0 + ((p / st.w | 0) + .5) * c] }; };
// where on a stamp's picture its two by two begins, and how wide one of its squares is, as parts of the picture's width
const stamp = (g, t, x, y, c, o = {}) => pic(g, 'm' + t, x, y + c * .04, c * 2.06, null, o);
function scene(g, b, api) {
  const st = api.st, nt = api.night, night = nt ? .18 : 0, L = lay(st), { c } = L, m = 34; ground(g, b, nt); ink.soft(g, ink.box(L.x0 - m, L.y0 - m, st.w * c + 2 * m, st.h * c + 2 * m, 12), { y: 8, blur: 12, a: .45 });
  slice(g, 'bed', L.x0 - m, L.y0 - m, st.w * c + 2 * m, st.h * c + 2 * m + 6, 44, 44, { night });
  st.ask.forEach((v, p) => { if (!v) return; const [x, y] = L.xy(p); pic(g, 'q' + (p * 5 + (p / st.w | 0)) % 3, x, y, c * 1.04, null, { night: nt ? .16 : 0, lift: 2 }); if (v > 1) pic(g, 'gold', x, y - 1, c * .93, null, {}); });
  TRAY.forEach(x => pic(g, 'box', x, TY, 96, 96, { night, lift: 4 }));
}
function make(api) {
  const { snd } = api; let hold = null, fly = null, bad = null, glow = null, wet = [], down = null;
  const st = () => api.st, left = () => st().par - api.s.length;
  const place = (x, y) => { const L = lay(st()), X = Math.round((x - L.x0) / L.c) - 1, Y = Math.round((y - L.y0) / L.c) - 1; return X < -1 || Y < -1 || X > st().w - 1 || Y > st().h - 1 ? -1 : Math.max(0, Math.min(st().w - 2, X)) + Math.max(0, Math.min(st().h - 2, Y)) * st().w; };
  const near = (x, y) => { const L = lay(st()), X = (x - L.x0) / L.c, Y = (y - L.y0) / L.c; return X > .25 && Y > .25 && X < st().w - .25 && Y < st().h - .25; };
  const corner = p => { const L = lay(st()), [x, y] = L.xy(p); return [x + L.c / 2, y + L.c / 2]; };
  const no = (m, w) => { bad = { m, t: 1 }; snd.cut('dull', { len: .2, vol: .45, rate: .7 }); api.say(api.word(w), 2600); api.wake(); };
  const press = m => { const w = R.why(st(), api.s, m); if (w) { no(m, w); return false; } glow = null; wet.push({ m, t: 1 }); snd.cut('hit', { len: .24, vol: .5, rate: .7 }); snd.cut('dull', { at: .02, len: .2, vol: .45, rate: .8 }); api.commit(R.apply(st(), api.s, m)); return true; };
  const lift = i => { snd.cut('scrape', { len: .28, vol: .3 }); glow = null; api.commit(R.apply(st(), api.s, -1 - i)); };
  const cellAt = (x, y) => { const L = lay(st()), X = Math.floor((x - L.x0) / L.c), Y = Math.floor((y - L.y0) / L.c); return X < 0 || Y < 0 || X >= st().w || Y >= st().h ? -1 : Y * st().w + X; };
  return {
    get idle() { return !fly; }, way(m) { return [[TRAY[m & 3], TY], [215, 600], (p => [p[0], p[1] + 58])(corner(m >> 2))]; }, sync() { hold = fly = bad = glow = null; wet = []; }, rush() { if (fly) { const m = fly.m; fly = null; press(m); } glow = null; },
    down(x, y) { const i = TRAY.findIndex(X => Math.abs(x - X) < 49 && Math.abs(y - TY) < 52); if (i >= 0) { if (!left()) return api.say(api.word('none'), 2400); hold = { t: i, x, y, go: false, X: x, Y: y }; return; } down = [x, y]; },
    move(x, y) { if (!hold) return; hold.x = x; hold.y = y; if (!hold.go && Math.hypot(x - hold.X, y - hold.Y) > 8) { hold.go = true; snd.cut('click', { len: .1, vol: .35 }); } },
    up(x, y) { const h = hold; hold = null; if (h) { if (!h.go) return api.say(api.word('drag'), 2200); if (near(x, y - 58)) press(place(x, y - 58) * 4 + h.t); return; } if (down && Math.hypot(x - down[0], y - down[1]) < 16) { const p = cellAt(x, y); if (p >= 0) for (let i = api.s.length - 1; i >= 0; i--) if (R.cells(st(), api.s[i]).includes(p)) { lift(i); break; } } down = null; },
    tick(dt) { let live = !!hold || !!glow; if (fly) { live = true; if ((fly.k += dt * 3) >= 1) { const m = fly.m; fly = null; press(m); } } if (bad) { live = true; if ((bad.t -= dt * 1.5) <= 0) bad = null; } for (const w of wet) w.t -= dt * 2; if (wet.length) live = true; wet = wet.filter(w => w.t > 0); return live; },
    async play(m) { fly = { m, k: 0 }; api.wake(); while (fly) await new Promise(r => setTimeout(r, 16)); await new Promise(r => setTimeout(r, 160)); }, glow(m) { glow = m.bad !== undefined ? { m: api.s[m.bad], c: '#e2482c' } : { m: m.next, c: '#ffd84d' }; api.say(api.word(m.bad !== undefined ? 'bad' : 'next'), 3200); },
    draw(g, now) {
      const S = st(), L = lay(S), { c } = L, nt = api.night, t = R.inked(S, api.s), beat = .55 + .45 * Math.sin(now / 200), night = nt ? .16 : 0;
      t.forEach((v, p) => { if (!v) return; const [x, y] = L.xy(p), full = v === S.ask[p]; if (v === 1 && S.ask[p] === 2) pic(g, 'ink', x, y - 1, c * .72, null, { a: .5 }); else { pic(g, 'ink', x, y - 1, c * .72); if (v > 1) { g.beginPath(); g.arc(x, y - 1, c * .15, 0, 7); g.fillStyle = '#d9a441'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#7a2a18'; g.stroke(); } } if (full) { g.beginPath(); g.arc(x, y - 1, c * .4, 0, 7); g.fillStyle = 'rgba(206,48,32,.16)'; g.fill(); } });
      // a line round each print, so that it can be found again and lifted
      const edge = (m, col, a, w) => { const C = R.cells(S, m), has = p => C.includes(p); g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; for (const p of C) { const [x, y] = L.xy(p), h = c / 2 - 3; for (const [q, A] of [[p - 1, [-h, -h, -h, h]], [p + 1, [h, -h, h, h]], [p - S.w, [-h, -h, h, -h]], [p + S.w, [-h, h, h, h]]]) { const side = Math.abs(q - p) === 1 && (q / S.w | 0) !== (p / S.w | 0); if (has(q) && !side) continue; g.beginPath(); g.moveTo(x + A[0], y + A[1]); g.lineTo(x + A[2], y + A[3]); g.stroke(); } } g.restore(); };
      api.s.forEach((m, i) => edge(m, ['#8c2417', '#5b3a86', '#22626c', '#8a6410', '#3f6b2a', '#8a3a68'][i % 6], .75, 2.4)); if (glow) edge(glow.m, glow.c, beat, 6); if (bad) edge(bad.m, '#e2482c', Math.min(1, bad.t * 2), 5);
      TRAY.forEach((x, i) => stamp(g, i, x, TY - 1, 33, { night, a: left() ? hold?.t === i && hold.go ? .3 : 1 : .3 }));
      for (const w of wet) { const [x, y] = corner(w.m >> 2); stamp(g, w.m & 3, x, y - (1 - w.t) * 30, c, { a: Math.min(1, w.t * 1.6), night, lift: 4 }); }
      if (hold?.go) { if (near(hold.x, hold.y - 58)) { const m = place(hold.x, hold.y - 58) * 4 + hold.t; edge(m, R.why(S, api.s, m) ? '#e2482c' : '#8fe0b4', 1, 5); } stamp(g, hold.t, hold.x, hold.y - 58, c, { a: .82, night, lift: 8 }); }
      if (fly) { const k = fly.k * fly.k * (3 - 2 * fly.k), [x, y] = corner(fly.m >> 2), X = TRAY[fly.m & 3]; stamp(g, fly.m & 3, X + (x - X) * k, TY + (y - TY) * k - Math.sin(k * Math.PI) * 30, 33 + (c - 33) * k, { night, lift: 8 }); }
    }
  };
}
export default { load: load(MAP), rev: 20, wait: 1200, sounds: ['dull', 'scrape', 'click', 'hit'], color: { day: '#e79a48', night: '#4a3a4e' }, top: 218, bottom: 764, scene, make };
