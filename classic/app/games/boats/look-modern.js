// Boats that glide until something stops them. They are each other’s brakes.
// The painted board: its motion lives here beside its drawing; what is right or possible is asked of the rules.
import { settle, ring } from '../../engines/coast/1/motion.js'; import { load, sheetOf, ART_X, ART_W } from '../../engines/coast/1/base.js'; import { fit, dot, pool } from '../../engines/coast/1/mini.js';
import { W, H, N, DX, DY, slide, route } from './rules.js'; import { PARTS } from './parts.js'; import stages from './stages.js';
const C = 58, X = 12, Y = 126;
const DOT = { hero: '#d4482f', b1: '#2d5fa6', b2: '#e6a62c' };
/** a stage's small picture in the list: its real layout, never a stock drawing */
function mini(g, S, n) { fit(g, 8, 11); g.translate(.5, .5); pool(g, 7, 10, n); S.rocks.forEach(p => dot(g, p, 7, .4, n ? '#93a3a5' : '#8c7a66')); S.goal.forEach((p, i) => { g.strokeStyle = i ? DOT.b1 : DOT.hero; g.lineWidth = .17; g.beginPath(); g.arc(p % 7 + .5, (p / 7 | 0) + .5, .38, 0, 7); g.stroke(); }); S.boats.forEach((p, i) => { g.fillStyle = [DOT.hero, DOT.b1, DOT.b2][i]; g.beginPath(); g.ellipse(p % 7 + .5, (p / 7 | 0) + .5, .33, .56, 0, 0, 7); g.fill(); }); }
/* three places, four stages each: the shallows by the jetty, the coral garden, the cape */
const place = S => 1 + (stages.indexOf(S) / 4 | 0), files = (S, n) => [`art/bg_${place(S)}${n ? '-n' : ''}.webp`, 'art/sheet.webp', 'art/float.webp'];
/** where the light may move on the water: inside the ropes, fading before them */
let wet = null; const water = () => { if (wet) return wet; const c = wet = sheetOf(310, 466), g = c.getContext('2d'), k = 310 / ART_W; g.setTransform(k, 0, 0, k, -ART_X * k, 0); g.shadowColor = '#000'; g.shadowBlur = 9; g.fillStyle = '#000'; g.beginPath(); g.roundRect(X + 6, Y + 6, W * C - 12, H * C - 12, 26); g.fill(); return c; };
/** a line of painted floats round the water: the boats cannot pass it */
function rope(g, n, float) {
  const x = X - 6, y = Y - 8, w = W * C + 12, h = H * C + 16, r = 30, arc = Math.PI * r / 2, L = 2 * (w + h - 4 * r) + 4 * arc, path = () => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  g.lineWidth = 7; g.strokeStyle = n ? 'rgba(2,16,34,.34)' : 'rgba(4,70,84,.2)'; g.save(); g.translate(2, 4); path(); g.stroke(); g.restore(); path(); g.lineWidth = 3; g.strokeStyle = '#6a4526'; g.stroke(); g.lineWidth = 1.7; g.strokeStyle = n ? '#b08a58' : '#d3a868'; g.stroke();
  const at = d => { for (const [l, X0, Y0, a] of [[w - 2 * r, x + r, y, 0], [arc, x + w - r, y + r, -1], [h - 2 * r, x + w, y + r, Math.PI / 2], [arc, x + w - r, y + h - r, -2], [w - 2 * r, x + w - r, y + h, Math.PI], [arc, x + r, y + h - r, -3], [h - 2 * r, x, y + h - r, -Math.PI / 2], [arc, x + r, y + r, -4]]) { if (d > l) { d -= l; continue; } if (Number.isInteger(a) && a < 0) { const t = (-a - 2) * Math.PI / 2 + d / r; return [X0 + Math.cos(t) * r, Y0 + Math.sin(t) * r, t + Math.PI / 2]; } return [X0 + Math.cos(a) * d, Y0 + Math.sin(a) * d, a]; } return [x + r, y, 0]; };
  const N = Math.round(L / 31), s = 12.5; for (let i = 0; i < N; i++) { const [u, v, a] = at((i + .5) * L / N); g.save(); g.translate(u, v); g.rotate(a); g.drawImage(float, -s / 2, -s * .47, s, s * .94); g.restore(); } if (n) { path(); }
}
export default {
  packKey: (S, n) => place(S) + (n ? 'n' : 'd'),
  async pack(S, n) { const [bg, sheet, float] = await Promise.all(files(S, n).map(load)), c = sheetOf(bg.width, bg.height), g = c.getContext('2d'), q = bg.width / ART_W; g.drawImage(bg, 0, 0); g.imageSmoothingQuality = 'high'; g.setTransform(q, 0, 0, q, -ART_X * q, 0); rope(g, n, float); let dim = sheet; if (n) { dim = sheetOf(sheet.width, sheet.height); const d = dim.getContext('2d'); d.drawImage(sheet, 0, 0); d.globalCompositeOperation = 'multiply'; d.fillStyle = '#b4bfe0'; d.fillRect(0, 0, dim.width, dim.height); d.globalCompositeOperation = 'destination-in'; d.drawImage(sheet, 0, 0); } return { bg: c, sheet, dim, sea: water(), map: PARTS }; },
  warm(n, S) { for (const f of files(S || stages[0], n)) load(f).catch(() => {}); },
  mini,
  create(b, st, api) {
    const rock = new Uint8Array(N); st.rocks.forEach(p => rock[p] = 1); let p, log, dir, sel, run, press, next = null, glow, knock, turn;
    const cx = q => X + (q % W + .5) * C, cy = q => Y + ((q / W | 0) + .5) * C, start = () => { p = st.boats.slice(); log = []; dir = [0, 0, 0]; sel = 0; run = press = next = glow = null; knock = [null, null, null]; turn = dir.map(() => ({ a: 0, z: 0, t: 0 })); }; start();
    const won = () => p[0] === st.goal[0] && (st.goal.length < 2 || p[1] === st.goal[1]);
    const heel = (j, now) => { const o = turn[j]; return o.a + (o.z - o.a) * (api.calm ? 1 : settle((now - o.t) / 1000, 1.7, .42)); }, head = (j, d) => { const now = performance.now(), a = heel(j, now), z = d * Math.PI / 2; turn[j] = { a, z: a + Math.atan2(Math.sin(z - a), Math.cos(z - a)), t: now }; };
    // what stopped the boat decides the sound, the spray and who rocks
    function hit(j, at, d, pow) {
      const u = at % W + DX[d], v = (at / W | 0) + DY[d], q = v * W + u, x = cx(at) + DX[d] * 27, y = cy(at) + DY[d] * 27, now = performance.now(); knock[j] = { d, t: now, a: -4 - pow }; api.buzz(8);
      if (u < 0 || v < 0 || u >= W || v >= H) { api.snd.sand(.5 + pow * .08); b.wave(x, y, 6, 30, { flat: d % 2 ? 1 : .6 }); b.burst(x, y, 9, { dir: Math.atan2(-DY[d], -DX[d]), arc: 2.4, v: 60, r: 3, o: .7, col: ['#f4e2b4', '#fff'] }); return; }
      const o = p.findIndex((z, i) => i !== j && z === q); if (o >= 0) { api.snd.wood(.6 + pow * .08); knock[o] = { d, t: now, a: 5 + pow }; b.wave(cx(q), cy(q), 18, 44); b.wave(cx(at), cy(at), 18, 40, { wait: .08 }); } else { api.snd.rock(.5 + pow * .08); b.burst(x, y, 14, { dir: Math.atan2(-DY[d], -DX[d]), arc: 2.8, v: 120, g: 190, r: 3, col: ['#fff', '#d8fbf4'] }); b.wave(cx(q), cy(q), 22, 42); }
    }
    function go(j, d, fast) {
      const n = slide(rock, p[j], d, p[(j + 1) % 3], p[(j + 2) % 3]); sel = j; glow = null; if (n === p[j]) { dir[j] = d; head(j, d); hit(j, p[j], d, 0); b.wake(); return; }
      const cells = Math.abs(n % W - p[j] % W) + Math.abs((n / W | 0) - (p[j] / W | 0)); log.push([j, p[j], dir[j]]); dir[j] = d; head(j, d);
      const ms = api.calm ? 60 : (170 + cells * 60) * (fast ? .8 : 1), me = run = { j, a: p[j], d, t: performance.now(), ms, cells, drop: 0 }; p[j] = n; api.snd.glide(ms / 1000);
      setTimeout(() => { if (run !== me && !me.end) return; hit(j, n, d, Math.min(5, cells)); st.goal.forEach((q, i) => { if (p[i] === q && i === j) { api.snd.chime(i ? 2 : 4); b.burst(cx(q), cy(q), 16, { v: 100, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); b.wave(cx(q), cy(q), 20, 52, { col: '#ffe28a', wait: .06 }); } }); }, ms);
      api.moves(log.length); if (won()) api.win(ms + 620); b.wake();
    }
    const near = (x, y) => { let k = -1, m = 40; p.forEach((q, j) => { const d = Math.hypot(cx(q) - x, cy(q) - y); if (d < m) { m = d; k = j; } }); return k; };
    return {
      idle: true, par: st.par, moves: () => log.length, reset: start, state: () => ({ p, log, dir }), load(s) { p = s.p; log = s.log; dir = s.dir; turn = dir.map(d => ({ a: d * Math.PI / 2, z: d * Math.PI / 2, t: 0 })); },
      teach() { const m = st.sol[0], j = m >> 2, d = m & 3, x = cx(p[j]), y = cy(p[j]); sel = j; return [[x, y], [x + DX[d] * 62, y + DY[d] * 62]]; }, 
      down(x, y) { if (api.busy()) return; const j = near(x, y); if (j >= 0) sel = j; press = { x, y, u: 0, v: 0 }; },
      move(x, y) { if (!press || api.busy()) return; const u = x - press.x, v = y - press.y; press.u = u; press.v = v; if (Math.max(Math.abs(u), Math.abs(v)) < 15) return; press = null; const d = Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0; if (run) next = [sel, d]; else go(sel, d); }, // a pull made while a boat still sails waits for it
      up() { press = null; },
      undo() { if (!log.length) return; run = next = null; const [j, q, d] = log.pop(); p[j] = q; dir[j] = d; head(j, d); sel = j; api.snd.glide(.16); api.moves(log.length); },
      hint() { const r = route(st, p); if (!r) return api.say(api.word('noWay')); if (!r.length) return; sel = r[0] >> 2; glow = { j: sel, d: r[0] & 3, t: performance.now() }; api.say(r.length === 1 ? api.word('lastPull') : api.word('tryThis')); b.wake(); },
      solution: () => st.sol.map(m => () => go(m >> 2, m & 3, 1)), pace: 820,
      draw(g, now) {
        const sway = (k, a) => api.calm ? 0 : Math.sin(now / 1000 * 1.25 + k * 2.1) * a;
        st.goal.forEach((q, i) => b.put('g' + i, cx(q) + sway(i, .8), cy(q) + sway(i + 4, 1), { r: sway(i + 2, .07), lit: 1 }));
        st.goal.forEach((q, i) => { if (!run && p[i] === q) { const z = 42 + sway(i, 2), r = g.createRadialGradient(cx(q), cy(q), 14, cx(q), cy(q), z); r.addColorStop(0, 'rgba(255,226,120,.85)'); r.addColorStop(1, 'rgba(255,226,120,0)'); g.fillStyle = r; g.beginPath(); g.arc(cx(q), cy(q), z, 0, 7); g.fill(); } });
        let live = false; const pos = p.map((q, j) => [cx(q) + sway(j, .9), cy(q) + sway(j + 3, 1.1)]), tilt = p.map((_, j) => heel(j, now) + sway(j + 5, .035));
        knock.forEach((o, j) => { if (!o || api.calm) return; const e = (now - o.t) / 1000, a = ring(e, 2.6, .24) * o.a; if (!a && e > .1) { knock[j] = null; return; } live = true; pos[j][0] += DX[o.d] * a; pos[j][1] += DY[o.d] * a; tilt[j] += ring(e, 2.1, .2) * .02 * o.a; });
        if (press && !run && Math.hypot(press.u, press.v) > 2) { const l = Math.hypot(press.u, press.v), m = Math.min(7, l * .5) / l; pos[sel][0] += press.u * m; pos[sel][1] += press.v * m; live = true; }
        if (run) {
          const o = run, k = Math.min(1, (now - o.t) / o.ms), e = k < .24 ? k * k / .4224 : (k - .12) / .88, x = cx(o.a), y = cy(o.a), u = cx(p[o.j]), v = cy(p[o.j]); live = true;
          if (k < 1) { pos[o.j] = [x + (u - x) * e, y + (v - y) * e]; const L = Math.hypot(pos[o.j][0] - x, pos[o.j][1] - y), dx = DX[o.d], dy = DY[o.d]; // the wake spreads and fades behind the stern
            g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const a = 16 + i * 9; if (a > L) break; const w = 5 + i * 2.1, f = 1 - i / 11; g.strokeStyle = `rgba(240,255,250,${.72 * f})`; g.lineWidth = 3 - i * .2; g.beginPath(); g.moveTo(pos[o.j][0] - dx * a - dy * w * s, pos[o.j][1] - dy * a + dx * w * s); g.lineTo(pos[o.j][0] - dx * (a + 9) - dy * (w + 2.4) * s, pos[o.j][1] - dy * (a + 9) + dx * (w + 2.4) * s); g.stroke(); }
            if (L - o.drop > 11) { o.drop = L; for (const s of [-1, 1]) b.burst(pos[o.j][0] - dx * 20 + dy * 11 * s, pos[o.j][1] - dy * 20 + dx * 11 * s, 1, { dir: Math.atan2(dx * s - dy * .6, dy * s - dx * .6), arc: 1, v: 34, r: 3, grow: 1.2, life: .75, o: .75, col: '#f2fffb' }); }
          } else { o.end = 1; run = null; if (next) { const [j, d] = next; next = null; if (!api.busy()) setTimeout(() => run || api.busy() || go(j, d), 0); } }
        }
        st.rocks.forEach((q, i) => b.put('r' + (q * 3 + i) % 5, cx(q), cy(q), { s: 1.02 }));
        if (!run && !api.busy()) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.setLineDash([7, 7]); g.lineDashOffset = api.calm ? 0 : now / 90; g.beginPath(); g.arc(...pos[sel], 28, 0, 7); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
        for (const j of [2, 1, 0]) { const [x, y] = pos[j], a = tilt[j]; g.fillStyle = 'rgba(6,52,62,.26)'; g.beginPath(); g.ellipse(x + 4, y + 6, 13, 24, a, 0, 7); g.fill(); b.put(j ? 'b' + j : 'hero', x, y, { r: a, s: 1.04, lit: 1 }); }
        if (glow) { const [x, y] = pos[glow.j], k = (now - glow.t) % 700 / 700; if (api.pulse(g, x, y, 29, now - glow.t)) { live = true; api.arrow(g, x + DX[glow.d] * (34 + k * 20), y + DY[glow.d] * (34 + k * 20), glow.d * Math.PI / 2, 1 - k * .5); } else glow = null; }
        return live;
      }
    };
  }
};
