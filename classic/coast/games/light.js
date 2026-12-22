import { settle } from '../motion.js';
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
// how many cells each lit segment lies from its lamp, so new light can travel
function reach(st, on) {
  const kind = new Map(); st.walls.forEach(p => kind.set(p, 'x')); st.src.forEach(s => kind.set(s[0], 'x')); st.mir.forEach((m, i) => kind.set(m[0], i)); const far = new Uint16Array(W * H * 4).fill(999);
  for (const [c, d0] of st.src) { const todo = [[c, d0, 0]]; while (todo.length) { let [p, d, n] = todo.shift(); for (;;) { const e = p * 4 + d; if (far[e] <= n) break; far[e] = n++; const x = p % W + DX[d], y = (p / W | 0) + DY[d]; if (x < 0 || y < 0 || x >= W || y >= H) break; p = y * W + x; const k = kind.get(p); if (k === 'x') break; if (k !== undefined) { const r = (on[k] ? BACK : SLASH)[d]; if (st.mir[k][1]) todo.push([p, d, n]); d = r; } } } }
  return far;
}
const NOTE = { 1: 0, 2: 2, 4: 4, 3: 1, 5: 3, 6: 5, 7: 6 }, MS = 17;
export default {
  id: 'light', name: 'منارات الضوء', top: 'light', low: 'dark',
  brief: 'المس المرايا لتدور، وأوصل لكل بلورة لونها',
  help: ['المس أي مرآة فتدور. كل مرآة تعكس من وجهيها، فقد تخدم شعاعين معًا.', 'المرآة المقطّعة تعكس نصف الضوء وتمرر نصفه.', 'البلورة تحتاج لونها بالضبط. البرتقالي أحمر مع أصفر، والأخضر أصفر مع أزرق، والبنفسجي أحمر مع أزرق، والأبيض الألوان الثلاثة.'],
  tips: [['half', st => st.mir.some(m => m[1]), 'المرآة المقطّعة تعكس نصف الضوء وتمرر نصفه'], ['mix', st => st.lamps.some(([, c]) => ![1, 2, 4].includes(c)), 'بعض البلورات تحتاج لونين معًا: أصفر مع أزرق يعطي أخضر']],
  create(b, st, api) {
    let on, log, t, glow = null, old, far, near, at = 0, turn = {}, lit = new Map(); const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, ang = st.mir.map(() => 0);
    const calc = () => { t = trace(st, on); far = reach(st, on); near = 999; for (let e = 0; e < far.length; e++) if (t.seg[e] && (!old || !old[e]) && far[e] < near) near = far[e]; };
    const start = () => { on = st.init.slice(); log = []; old = null; turn = {}; glow = null; at = performance.now(); on.forEach((v, i) => ang[i] = v); calc(); lit = new Map(st.lamps.filter(([p, c]) => t.hit[p] === c).map(([p]) => [p, 0])); };
    start();
    const face = (i, now) => { const m = turn[i]; return m ? m.from + (ang[i] - m.from) * settle((now - m.t) / 1000, 2.9, .36) : ang[i]; };
    // when the light reaches this place, in ms after the last turn
    const when = p => { let n = 999; for (let d = 0; d < 4; d++) { const u = p % W - DX[d], v = (p / W | 0) - DY[d]; if (u < 0 || v < 0 || u >= W || v >= H) continue; const e = (v * W + u) * 4 + d; if (t.seg[e] && far[e] < n) n = far[e]; } return n > 900 ? 0 : 70 + Math.max(0, n + 1 - near) * MS; };
    function flip(i, quiet, back) {
      const now = performance.now(); turn[i] = { from: face(i, now), t: now }; ang[i] += back ? -1 : 1; on[i] ^= 1; old = t.seg; at = now; calc(); b.wake();
      const was = lit; lit = new Map(); for (const [p, c] of st.lamps) if (t.hit[p] === c) { const w = was.has(p) ? 0 : when(p); lit.set(p, was.has(p) ? was.get(p) : now + w); if (!was.has(p)) setTimeout(() => { if (lit.has(p)) { api.snd.chime(NOTE[c]); b.burst(cx(p), cy(p), 12, { v: 95, r: 3, life: .7, star: 1, col: [HUE[c], '#fff'] }); b.wave(cx(p), cy(p), 16, 44, { col: HUE[c] }); } }, api.calm ? 0 : w); }
      if (!quiet) { api.snd.glass(); api.snd.air(900, 1500, .1, 0, .08, 3); api.buzz(6); api.moves(log.length); } if (t.won) api.win(api.calm ? 420 : Math.max(620, ...st.lamps.map(([p]) => when(p) + 420)));
    }
    return {
      idle: true, par: st.sol.filter((v, i) => v !== st.init[i]).length, moves: () => log.length, reset: start, state: () => ({ on, log }),
      load(s) { on = s.on; log = s.log; on.forEach((v, i) => ang[i] = v); old = null; calc(); lit = new Map(st.lamps.filter(([p, c]) => t.hit[p] === c).map(([p]) => [p, 0])); },
      teach: () => { const i = on.findIndex((v, i) => v !== st.sol[i]); return [[cx(st.mir[i][0]), cy(st.mir[i][0])]]; }, first: 'المس المرآة لتدور، ووجّه الضوء إلى البلورات',
      down(x, y) { const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); if (c < 0 || r < 0 || c >= W || r >= H) return; const i = st.mir.findIndex(m => m[0] === r * W + c); if (i < 0 || api.busy()) return; log.push(i); glow = null; flip(i); },
      undo() { if (log.length) flip(log.pop(), false, true); },
      hint() { const i = on.findIndex((v, i) => v !== st.sol[i]); if (i < 0) return; glow = { p: st.mir[i][0], t: performance.now() }; api.say('هذه المرآة تحتاج دورة'); b.wake(); },
      solution: () => st.sol.flatMap((v, i) => v !== st.init[i] ? [() => { log.push(i); flip(i); }] : []), pace: 420,
      draw(g, now) {
        const e = api.calm ? 1e6 : now - at; let live = e < 1400;
        for (const m of st.mir) { g.fillStyle = 'rgba(8,28,40,.22)'; g.beginPath(); g.ellipse(cx(m[0]) + 1.5, cy(m[0]) + 2.5, 24, 24, 0, 0, 7); g.fill(); }
        g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
        // light that has just been cut off fades; new light runs out from the mirror that let it through
        const beam = (p, d, c, part, a0) => { const x = p % W + DX[d], y = (p / W | 0) + DY[d], out = x < 0 || y < 0 || x >= W || y >= H, q = y * W + x, stop = !out && (st.walls.includes(q) || st.src.some(s => s[0] === q)), l = (out ? .5 : stop ? .62 : 1) * part, x0 = cx(p), y0 = cy(p), x1 = x0 + DX[d] * C * l, y1 = y0 + DY[d] * C * l; for (const [w, a] of [[19, .15], [9, .34], [4.2, .95]]) { g.strokeStyle = HUE[c]; g.globalAlpha = a * a0; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } g.strokeStyle = '#fff'; g.globalAlpha = .72 * a0; g.lineWidth = 1.5; g.stroke(); if (!api.calm) { g.setLineDash([9, 107]); g.lineDashOffset = far[p * 4 + d] * C - now * .085; g.globalAlpha = .8 * a0; g.lineWidth = 3.4; g.stroke(); g.setLineDash([]); } };
        for (let s = 0; s < W * H * 4; s++) { const c = t.seg[s], o = old?.[s] || 0; if (c && c === o) beam(s >> 2, s & 3, c, 1, 1); else { if (o && e < 170) beam(s >> 2, s & 3, o, 1, 1 - e / 170); if (c) { const k = old ? (e - 70 - (far[s] - near) * MS) / MS : 1; if (k > 0) beam(s >> 2, s & 3, c, Math.min(1, k), 1); } } }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        st.walls.forEach((p, i) => b.put('w' + i % 3, cx(p), cy(p), { s: .86, r: api.calm ? 0 : Math.sin(now / 1500 + p) * .025 }));
        st.src.forEach(([p, d, c]) => { const r = g.createRadialGradient(cx(p), cy(p), 4, cx(p), cy(p), 34 + Math.sin(now / 420 + p) * 2); r.addColorStop(0, HUE[c] + '77'); r.addColorStop(1, HUE[c] + '00'); g.fillStyle = r; g.beginPath(); g.arc(cx(p), cy(p), 38, 0, 7); g.fill(); b.put('s' + c, cx(p), cy(p), { r: d * Math.PI / 2, lit: 1 }); });
        st.lamps.forEach(([p, c]) => {
          const ok = lit.has(p) && now >= lit.get(p), q = ok ? (now - lit.get(p)) / 1000 : 0, pop = ok && lit.get(p) ? 1 + .22 * Math.max(0, 1 - q * 2.4) * Math.cos(q * 15) : 1; if (ok) { const z = 40 * pop + Math.sin(now / 520 + p) * 2.5, r = g.createRadialGradient(cx(p), cy(p), 6, cx(p), cy(p), z); r.addColorStop(0, HUE[c] + 'cc'); r.addColorStop(1, HUE[c] + '00'); g.fillStyle = r; g.beginPath(); g.arc(cx(p), cy(p), z, 0, 7); g.fill(); }
          b.put(`l${c}${ok ? 1 : 0}`, cx(p), cy(p), { lit: 1, s: 1.06 * pop });
          if (t.hit[p] && t.hit[p] !== c && e > when(p)) { g.strokeStyle = HUE[t.hit[p]]; g.lineWidth = 3; g.setLineDash([5, 5]); g.lineDashOffset = api.calm ? 0 : -now / 60; g.beginPath(); g.arc(cx(p), cy(p), 22.5, 0, 7); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
        });
        st.mir.forEach(([p, half], i) => b.put(half ? 'half' : 'mir', cx(p), cy(p), { r: (api.calm ? ang[i] : face(i, now)) * Math.PI / 2, lit: 1 }));
        if (glow) { if (api.pulse(g, cx(glow.p), cy(glow.p), 27, now - glow.t)) live = true; else glow = null; }
        return live;
      }
    };
  }
};
