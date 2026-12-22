// Beams of light. Rotate two-sided mirrors until every crystal gets exactly its colour.
const W = 7, H = 9, C = 58, X = 12, Y = 148, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const SLASH = [1, 0, 3, 2], BACK = [3, 2, 1, 0];
export const HUE = { 1: '#ff4a38', 2: '#ffc233', 4: '#2f86ff', 3: '#ff8a2a', 5: '#c36cf2', 6: '#4fd06c', 7: '#fff6dc' };
export function trace(st, on) {
  const kind = new Map(); st.walls.forEach(p => kind.set(p, 'x')); st.src.forEach(s => kind.set(s[0], 'x')); st.mir.forEach((m, i) => kind.set(m[0], i));
  const hit = new Uint8Array(W * H), seg = new Uint8Array(W * H * 4);
  for (const [c, d0, col] of st.src) {
    const todo = [[c, d0]];
    while (todo.length) {
      let [p, d] = todo.pop();
      for (;;) {
        if (seg[p * 4 + d] & col) break; seg[p * 4 + d] |= col;
        const x = p % W + DX[d], y = (p / W | 0) + DY[d]; if (x < 0 || y < 0 || x >= W || y >= H) break;
        p = y * W + x; hit[p] |= col; const k = kind.get(p); if (k === 'x') break;
        if (k !== undefined) { const r = (on[k] ? BACK : SLASH)[d]; if (st.mir[k][1]) todo.push([p, d]); d = r; }
      }
    }
  }
  return { hit, seg, won: st.lamps.every(([p, c]) => hit[p] === c) };
}
export default {
  id: 'light', name: 'منارات الضوء', top: 'light', low: 'dark',
  brief: 'المس المرايا لتدور، وأوصل لكل بلورة لونها',
  help: ['المس أي مرآة فتدور. كل مرآة تعكس من وجهيها، فقد تخدم شعاعين معًا.', 'المرآة المقطّعة تعكس نصف الضوء وتمرر نصفه.', 'البلورة تحتاج لونها بالضبط. البرتقالي أحمر مع أصفر، والأخضر أصفر مع أزرق، والبنفسجي أحمر مع أزرق.'],
  create(b, st, api) {
    let on, log, t, turn = {}, glow = null; const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C;
    const start = () => { on = st.init.slice(); log = []; t = trace(st, on); turn = {}; glow = null; };
    start();
    const lit = () => st.lamps.filter(([p, c]) => t.hit[p] === c).length;
    function flip(i, quiet) { const had = lit(); on[i] ^= 1; turn[i] = performance.now(); t = trace(st, on); if (lit() > had && !t.won) api.snd.pearl(); if (!quiet) { api.snd.glass(); api.moves(log.length); } b.wake(); if (t.won) api.win(420); }
    return {
      par: st.sol.filter((v, i) => v !== st.init[i]).length, moves: () => log.length, reset: start, state: () => ({ on, log }),
      load(s) { on = s.on; log = s.log; t = trace(st, on); },
      down(x, y) { const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); if (c < 0 || r < 0 || c >= W || r >= H) return; const i = st.mir.findIndex(m => m[0] === r * W + c); if (i < 0 || api.busy()) return; log.push(i); glow = null; flip(i); },
      undo() { if (log.length) flip(log.pop()); },
      hint() { const i = on.findIndex((v, i) => v !== st.sol[i]); glow = { p: st.mir[i][0], t: performance.now() }; api.say('هذه المرآة تحتاج دورة'); b.wake(); },
      solution: () => st.sol.flatMap((v, i) => v !== st.init[i] ? [() => { log.push(i); flip(i); }] : []), pace: 330,
      draw(g, now) {
        let live = false;
        for (const m of st.mir) { g.fillStyle = 'rgba(8,28,40,.20)'; g.beginPath(); g.ellipse(cx(m[0]), cy(m[0]), 24, 24, 0, 0, 7); g.fill(); }
        g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
        for (const [w, a] of [[17, .16], [9, .34], [4.2, .95]]) for (let p = 0; p < W * H; p++) for (let d = 0; d < 4; d++) {
          const c = t.seg[p * 4 + d]; if (!c) continue; const x = p % W + DX[d], y = (p / W | 0) + DY[d], out = x < 0 || y < 0 || x >= W || y >= H, q = y * W + x, stop = !out && (st.walls.includes(q) || st.src.some(s => s[0] === q)), l = out ? .5 : stop ? .62 : 1;
          g.strokeStyle = HUE[c]; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.moveTo(cx(p), cy(p)); g.lineTo(cx(p) + DX[d] * C * l, cy(p) + DY[d] * C * l); g.stroke();
          if (w < 5) { g.strokeStyle = '#fff'; g.globalAlpha = .75; g.lineWidth = 1.5; g.stroke(); }
        }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        st.walls.forEach((p, i) => b.put('w' + i % 3, cx(p), cy(p), { s: .86 }));
        st.src.forEach(([p, d, c]) => b.put('s' + c, cx(p), cy(p), { r: d * Math.PI / 2, lit: 1 }));
        st.lamps.forEach(([p, c]) => {
          const ok = t.hit[p] === c; if (ok) { const r = g.createRadialGradient(cx(p), cy(p), 6, cx(p), cy(p), 40); r.addColorStop(0, HUE[c] + 'cc'); r.addColorStop(1, HUE[c] + '00'); g.fillStyle = r; g.beginPath(); g.arc(cx(p), cy(p), 40, 0, 7); g.fill(); }
          b.put(`l${c}${ok ? 1 : 0}`, cx(p), cy(p), { lit: 1, s: 1.06 });
          if (t.hit[p] && !ok) { g.strokeStyle = HUE[t.hit[p]]; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.arc(cx(p), cy(p), 22.5, 0, 7); g.stroke(); g.setLineDash([]); }
        });
        st.mir.forEach(([p, half], i) => { const k = turn[i] ? Math.min(1, (now - turn[i]) / (api.calm ? 1 : 170)) : 1; if (k < 1) live = true; b.put(half ? 'half' : 'mir', cx(p), cy(p), { r: (on[i] - (1 - ease(k)) * (on[i] ? 1 : -1)) * Math.PI / 2, lit: 1 }); });
        if (glow) live = api.pulse(g, cx(glow.p), cy(glow.p), 27, now - glow.t) || live;
        return live;
      }
    };
  }
};
const ease = t => t * t * (3 - 2 * t);
