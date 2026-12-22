import { settle, ring } from '../motion.js';
// Boats that glide until something stops them. They are each other's brakes.
const W = 7, H = 10, N = W * H, C = 58, X = 12, Y = 126, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export function slide(rock, p, d, a, b) { let x = p % W, y = p / W | 0; for (;;) { const u = x + DX[d], v = y + DY[d], q = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || rock[q] || q === a || q === b) return y * W + x; x = u; y = v; } }
export function route(st, from) {
  const rock = new Uint8Array(N); st.rocks.forEach(p => rock[p] = 1); const seen = new Int32Array(N * N * N).fill(-1), q = [from[0] * N * N + from[1] * N + from[2]]; seen[q[0]] = -2;
  for (let i = 0; i < q.length; i++) {
    const s = q[i], p = [s / N / N | 0, (s / N | 0) % N, s % N];
    if (p[0] === st.goal[0] && (st.goal.length < 2 || p[1] === st.goal[1])) { const o = []; let k = s; while (seen[k] !== -2) { const v = seen[k]; o.unshift(v % 12); k = v / 12 | 0; } return o; }
    for (let j = 0; j < 3; j++) for (let d = 0; d < 4; d++) { const n = slide(rock, p[j], d, p[(j + 1) % 3], p[(j + 2) % 3]); if (n === p[j]) continue; const z = p.slice(); z[j] = n; const u = z[0] * N * N + z[1] * N + z[2]; if (seen[u] === -1) { seen[u] = s * 12 + j * 4 + d; q.push(u); } }
  }
  return null;
}
export default {
  id: 'boats', name: 'قوارب الشعاب', top: 'dark', low: 'dark',
  brief: 'اسحب القارب فينزلق حتى يوقفه شيء. أوقف الأحمر على طوقه',
  help: ['اسحب أي قارب في اتجاه، فينزلق ولا يقف إلا عند صخرة أو قارب أو الشاطئ.', 'أوقف القارب الأحمر على الطوق الأحمر. المرور فوقه لا يكفي.', 'في المراحل الأخيرة للقارب الأزرق طوق أيضًا، ويجب أن يقف الاثنان معًا.'],
  tips: [['two', st => st.goal.length > 1, 'للقارب الأزرق طوق أيضًا، ويجب أن يقف الاثنان معًا']],
  create(b, st, api) {
    const rock = new Uint8Array(N); st.rocks.forEach(p => rock[p] = 1); let p, log, dir, sel, run, press, glow, knock, turn;
    const cx = q => X + (q % W + .5) * C, cy = q => Y + ((q / W | 0) + .5) * C, start = () => { p = st.boats.slice(); log = []; dir = [0, 0, 0]; sel = 0; run = press = glow = null; knock = [null, null, null]; turn = dir.map(() => ({ a: 0, z: 0, t: 0 })); }; start();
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
      teach() { const m = st.sol[0], j = m >> 2, d = m & 3, x = cx(p[j]), y = cy(p[j]); sel = j; return [[x, y], [x + DX[d] * 62, y + DY[d] * 62]]; }, first: 'اسحب القارب، ولا يقف إلا إذا صدم شيئًا',
      down(x, y) { if (api.busy()) return; const j = near(x, y); if (j >= 0) sel = j; press = { x, y, u: 0, v: 0 }; },
      move(x, y) { if (!press || api.busy() || run) return; const u = x - press.x, v = y - press.y; press.u = u; press.v = v; if (Math.max(Math.abs(u), Math.abs(v)) < 15) return; press = null; go(sel, Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0); },
      up() { press = null; },
      undo() { if (run || !log.length) return; const [j, q, d] = log.pop(); p[j] = q; dir[j] = d; head(j, d); sel = j; api.snd.glide(.16); api.moves(log.length); },
      hint() { const r = route(st, p); if (!r?.length) return; sel = r[0] >> 2; glow = { j: sel, d: r[0] & 3, t: performance.now() }; api.say(r.length === 1 ? 'سحبة واحدة وتنتهي' : 'جرّب هذا الاتجاه'); b.wake(); },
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
          } else { o.end = 1; run = null; }
        }
        st.rocks.forEach((q, i) => b.put('r' + (q * 7 + i) % 4, cx(q), cy(q), { s: .98 }));
        if (!run && !api.busy()) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.setLineDash([7, 7]); g.lineDashOffset = api.calm ? 0 : now / 90; g.beginPath(); g.arc(...pos[sel], 28, 0, 7); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
        for (const j of [2, 1, 0]) { const [x, y] = pos[j], a = tilt[j]; g.fillStyle = 'rgba(6,52,62,.26)'; g.beginPath(); g.ellipse(x + 4, y + 6, 13, 24, a, 0, 7); g.fill(); b.put(j ? 'b' + j : 'hero', x, y, { r: a, s: 1.04, lit: 1 }); }
        if (glow) { const [x, y] = pos[glow.j], k = (now - glow.t) % 700 / 700; if (api.pulse(g, x, y, 29, now - glow.t)) { live = true; api.arrow(g, x + DX[glow.d] * (34 + k * 20), y + DY[glow.d] * (34 + k * 20), glow.d * Math.PI / 2, 1 - k * .5); } else glow = null; }
        return live;
      }
    };
  }
};
