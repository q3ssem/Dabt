// Stepping stones on a six-beat tide. Plan where to stand and when.
const W = 5, H = 8, N = 40, CX = 78, CY = 72, X = 20, Y = 132, LOW = 40, TOP = 41;
export const up = (st, p, t) => p >= N || (st.tide[p] >> (t % 6) & 1) === 1;
export function next(st, s, z) { // one beat; null if the step is impossible
  const { p, t, got } = s, n = t + 1, all = (1 << st.pearls.length) - 1;
  if (z === TOP) { if (p >= W || got !== all) return null; }
  else if (z === LOW) { if (p !== LOW && (p < N - W || p >= N)) return null; }
  else { if (p === LOW ? z < N - W : p >= N || (p !== z && Math.abs(p % W - z % W) + Math.abs((p / W | 0) - (z / W | 0)) !== 1)) return null; if (!up(st, z, n)) return null; }
  const i = st.pearls.indexOf(z); return { p: z, t: n, got: i >= 0 ? got | 1 << i : got };
}
export const steps = p => p === LOW ? [LOW, 35, 36, 37, 38, 39] : [p, ...(p % W ? [p - 1] : []), ...(p % W < W - 1 ? [p + 1] : []), p < W ? TOP : p - W, p >= N - W ? LOW : p + W];
export function route(st, s0) {
  const key = s => (s.p * 6 + s.t % 6) * 8 + s.got, from = new Map([[key(s0), null]]), q = [s0];
  for (const s of q) { if (s.p === TOP) { const o = []; let k = s; while (k !== s0) { o.unshift(k.p); k = from.get(key(k)); } return o; } for (const z of steps(s.p)) { const n = next(st, s, z); if (n && !from.has(key(n))) { from.set(key(n), s); q.push(n); } } }
  return null;
}
export default {
  id: 'tide', name: 'صخور المدّ', top: 'dark', low: 'dark',
  brief: 'اجمع اللآلئ الثلاث واعبر إلى الشاطئ الأعلى قبل أن تغمرك الصخور',
  help: ['كل خطوة أو انتظار يحرّك المدّ نبضة، فتغرق صخور وتظهر أخرى.', 'حول كل صخرة ست نقاط هي نبضات المدّ مع اتجاه الساعة. الفاتحة ظاهرة والداكنة غارقة، والنقطة الكبيرة هي الآن. الصخرة التي يغطيها الماء ستغرق في النبضة القادمة.', 'المس صخرة مجاورة لتقفز، أو المس السلطعون لينتظر في مكانه.'],
  create(b, st, api) {
    let s, log, hop, shake, glow, tick; const cx = p => p === LOW ? s0x : p === TOP ? topx : X + (p % W + .5) * CX, cy = p => p === LOW ? 752 : p === TOP ? 92 : Y + ((p / W | 0) + .5) * CY; let s0x = 215, topx = 215;
    const start = () => { s = { p: LOW, t: 0, got: 0 }; log = []; hop = shake = glow = tick = null; s0x = topx = 215; }; start();
    function go(z) {
      const n = next(st, s, z), now = performance.now(); glow = null; if (!n) { if (z !== s.p) { shake = { t: now, z }; api.snd.splash(); if (z === TOP) api.say('ما زالت هناك لآلئ على الصخور'); } else { shake = { t: now, z }; api.snd.no(); api.say('هذه الصخرة تغرق الآن، تحرّك'); } b.wake(); return; }
      const a = [cx(s.p), cy(s.p)]; if (z === LOW && s.p !== LOW) s0x = cx(s.p); if (z === TOP) topx = cx(s.p); log.push(s); hop = { a, t: now, wait: z === s.p }; tick = { from: s.t, t: now }; if (n.got !== s.got) setTimeout(() => api.snd.pearl(), 230); s = n; z === log.at(-1).p ? api.snd.air(500, 300, .2, 0, .16) : api.snd.hop(); api.moves(log.length); if (z === TOP) api.win(520); b.wake();
    }
    return {
      par: st.par, unit: 'نبضة', moves: () => log.length, reset: start, state: () => ({ s, log }), load(v) { s = v.s; log = v.log; }, tool: { icon: 'wait', label: 'انتظر', run: () => { if (!api.busy()) go(s.p); } },
      down(x, y) {
        if (api.busy() || s.p === TOP) return; let z; if (y > Y + H * CY + 4) z = LOW; else if (y < Y - 4) z = TOP; else { const c = Math.floor((x - X) / CX), r = Math.floor((y - Y) / CY); if (c < 0 || c >= W || r < 0 || r >= H) return; z = r * W + c; }
        if (!steps(s.p).includes(z)) return; if (z < N && !st.tide[z]) { shake = { t: performance.now(), z }; api.snd.splash(); return; } go(z);
      },
      undo() { if (log.length) { s = log.pop(); hop = tick = null; api.moves(log.length); } },
      hint() { const r = route(st, s); if (!r) { api.say('لا طريق من هنا، تراجع خطوة أو أكثر'); api.flash('undo'); return; } glow = { z: r[0], t: performance.now() }; api.say(r[0] === s.p ? 'انتظر نبضة هنا' : 'الخطوة التالية هنا'); b.wake(); },
      solution: () => st.sol.map(z => () => go(z)), pace: 430,
      draw(g, now) {
        let live = false; const f = tick ? Math.min(1, (now - tick.t) / (api.calm ? 1 : 300)) : 1; if (f < 1) live = true; const can = api.busy() ? [] : steps(s.p).filter(z => z !== s.p && next(st, s, z));
        for (let p = 0; p < N; p++) {
          const m = st.tide[p]; if (!m) continue; const x = cx(p), y = cy(p); if (m === 63) { b.put('fix', x, y); }
          else {
            const is = up(st, p, s.t) ? 1 : 0, was = tick ? (up(st, p, tick.from) ? 1 : 0) : is, k = was + (is - was) * ease(f), v = (p * 7 + (p / W | 0)) % 3; if (k < 1) b.put('low' + v, x, y, { a: 1 - k * .6 }); const soon = up(st, p, s.t + 1); if (!is && soon) b.put('up' + v, x, y + 5, { a: .3 * f, s: .84 }); if (k > 0) b.put('up' + v, x, y + (1 - k) * 5, { a: k, s: .88 + .12 * k });
            if (is && !soon) { g.globalAlpha = f; g.fillStyle = 'rgba(38,140,152,.42)'; g.beginPath(); g.ellipse(x, y + 1, 27, 23, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(226,255,247,.9)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x, y - 1, 21, 16, 0, .3, 2.9); g.stroke(); g.globalAlpha = 1; }
            for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 - Math.PI / 2, on = m >> i & 1, cur = i === s.t % 6, u = x + Math.cos(a) * 33, w = y + Math.sin(a) * 30; g.fillStyle = '#0a3340'; g.beginPath(); g.arc(u, w, cur ? 6.6 : 4.3, 0, 7); g.fill(); g.fillStyle = on ? '#fff3cf' : '#22687a'; g.beginPath(); g.arc(u, w, cur ? 4.8 : 2.9, 0, 7); g.fill(); }
          }
          const i = st.pearls.indexOf(p); if (i >= 0 && !(s.got >> i & 1)) b.put('pearl', x, y - 3 + Math.sin(now / 520 + i) * 0, { lit: 1, s: 1.02, a: up(st, p, s.t) ? 1 : .5 });
        }
        for (const z of can) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.6; g.beginPath(); if (z < N) g.ellipse(cx(z), cy(z), 25, 22, 0, 0, 7); else g.ellipse(z === TOP ? cx(s.p) : cx(s.p), cy(z), 20, 12, 0, 0, 7); g.stroke(); }
        // pearls carried so far sit on the upper sand
        for (let i = 0; i < 3; i++) b.put('pearl', 172 + i * 43, 82, { lit: 1, s: .86, a: s.got >> i & 1 ? 1 : .26 });
        let x = cx(s.p), y = cy(s.p) - 4, r = 0; if (hop) { const k = Math.min(1, (now - hop.t) / (api.calm ? 1 : 290)); if (k < 1) { live = true; const e = ease(k); x = hop.a[0] + (x - hop.a[0]) * e; y = hop.a[1] - 4 + (y + 4 - hop.a[1]) * e - Math.sin(k * Math.PI) * (hop.wait ? 7 : 24); } else hop = null; }
        if (shake) { const k = (now - shake.t) / 380; if (k < 1) { live = true; x += Math.sin(k * 25) * 5 * (1 - k); if (shake.z < N && shake.z !== s.p) { const u = cx(shake.z), v = cy(shake.z); g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 3; for (const q of [12, 24]) { g.beginPath(); g.ellipse(u, v, q + k * 16, (q + k * 16) * .8, 0, 0, 7); g.stroke(); } } } else shake = null; }
        b.put('crab', x, y, { lit: 1, s: .92 }); if (glow) { live = api.pulse(g, glow.z >= N ? cx(s.p) : cx(glow.z), cy(glow.z), 30, now - glow.t) || live; } return live;
      }
    };
  }
};
const ease = t => t * t * (3 - 2 * t);
