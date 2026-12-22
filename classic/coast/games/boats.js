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
  create(b, st, api) {
    const rock = new Uint8Array(N); st.rocks.forEach(p => rock[p] = 1); let p, log, dir, sel, run, press, glow;
    const cx = q => X + (q % W + .5) * C, cy = q => Y + ((q / W | 0) + .5) * C, start = () => { p = st.boats.slice(); log = []; dir = [0, 0, 0]; sel = 0; run = press = glow = null; }; start();
    const won = () => p[0] === st.goal[0] && (st.goal.length < 2 || p[1] === st.goal[1]);
    function go(j, d, fast) {
      const n = slide(rock, p[j], d, p[(j + 1) % 3], p[(j + 2) % 3]); sel = j; glow = null; if (n === p[j]) { dir[j] = d; api.snd.bump(); b.wake(); return; }
      const cells = Math.abs(n % W - p[j] % W) + Math.abs((n / W | 0) - (p[j] / W | 0)); log.push([j, p[j], dir[j]]); dir[j] = d;
      const ms = api.calm ? 60 : (150 + cells * 62) * (fast ? .8 : 1); run = { j, a: p[j], d, t: performance.now(), ms, cells }; p[j] = n; api.snd.glide(ms / 1000); setTimeout(() => api.snd.bump(), ms); api.moves(log.length); if (won()) api.win(ms + 260); b.wake();
    }
    const near = (x, y) => { let k = -1, m = 40; p.forEach((q, j) => { const d = Math.hypot(cx(q) - x, cy(q) - y); if (d < m) { m = d; k = j; } }); return k; };
    return {
      par: st.par, moves: () => log.length, reset: start, state: () => ({ p, log, dir }), load(s) { p = s.p; log = s.log; dir = s.dir; },
      down(x, y) { if (api.busy()) return; const j = near(x, y); if (j >= 0) sel = j; press = { x, y }; },
      move(x, y) { if (!press || api.busy() || run) return; const u = x - press.x, v = y - press.y; if (Math.max(Math.abs(u), Math.abs(v)) < 15) return; press = null; go(sel, Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : v > 0 ? 2 : 0); },
      up() { press = null; },
      undo() { if (run || !log.length) return; const [j, q, d] = log.pop(); p[j] = q; dir[j] = d; sel = j; api.moves(log.length); },
      hint() { const r = route(st, p); if (!r?.length) return; sel = r[0] >> 2; glow = { j: sel, d: r[0] & 3, t: performance.now() }; api.say(r.length === 1 ? 'سحبة واحدة وتنتهي' : 'جرّب هذا الاتجاه'); b.wake(); },
      solution: () => st.sol.map(m => () => go(m >> 2, m & 3, 1)), pace: 760,
      draw(g, now) {
        st.goal.forEach((q, i) => b.put('g' + i, cx(q), cy(q)));
        st.goal.forEach((q, i) => { if (!run && p[i] === q) { const r = g.createRadialGradient(cx(q), cy(q), 14, cx(q), cy(q), 42); r.addColorStop(0, 'rgba(255,226,120,.85)'); r.addColorStop(1, 'rgba(255,226,120,0)'); g.fillStyle = r; g.beginPath(); g.arc(cx(q), cy(q), 42, 0, 7); g.fill(); } });
        let live = false, pos = p.map(q => [cx(q), cy(q)]), ang = dir.map(d => d * Math.PI / 2);
        if (run) {
          const k = Math.min(1, (now - run.t) / run.ms), e = k < .18 ? k * k / .18 / 1.82 * 2 * .5 + 0 : (k - .09) / .91, x = cx(run.a), y = cy(run.a), [u, v] = pos[run.j]; pos[run.j] = [x + (u - x) * Math.min(1, e), y + (v - y) * Math.min(1, e)];
          const L = Math.hypot(pos[run.j][0] - x, pos[run.j][1] - y), dx = DX[run.d], dy = DY[run.d]; // the wake spreads and fades behind the stern
          g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = 18 + i * 9; if (a > L) break; const w = 5 + i * 1.8, f = (1 - i / 9) * (1 - Math.max(0, k - .7) / .3); g.strokeStyle = `rgba(240,255,250,${.75 * f})`; g.lineWidth = 2.6 - i * .2; g.beginPath(); g.moveTo(pos[run.j][0] - dx * a - dy * w * s, pos[run.j][1] - dy * a + dx * w * s); g.lineTo(pos[run.j][0] - dx * (a + 8) - dy * (w + 2) * s, pos[run.j][1] - dy * (a + 8) + dx * (w + 2) * s); g.stroke(); }
          if (now - run.t > run.ms + 180) run = null; else { live = true; const q = (now - run.t - run.ms) / 180; if (q > 0) { const r = Math.sin(q * Math.PI) * 3.5; pos[run.j][0] -= dx * r; pos[run.j][1] -= dy * r; } }
        }
        st.rocks.forEach((q, i) => b.put('r' + (q * 7 + i) % 4, cx(q), cy(q), { s: .98 }));
        if (!run && !api.busy()) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.setLineDash([7, 7]); g.beginPath(); g.arc(...pos[sel], 28, 0, 7); g.stroke(); g.setLineDash([]); }
        [2, 1, 0].forEach(j => b.put(j ? 'b' + j : 'hero', ...pos[j], { r: ang[j], s: 1.04 }));
        if (glow) { const [x, y] = pos[glow.j], k = (now - glow.t) % 700 / 700; live = api.pulse(g, x, y, 29, now - glow.t); if (live) api.arrow(g, x + DX[glow.d] * (34 + k * 20), y + DY[glow.d] * (34 + k * 20), glow.d * Math.PI / 2, 1 - k * .5); else glow = null; }
        return live;
      }
    };
  }
};
