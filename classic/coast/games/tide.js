import { ease, settle, ring } from '../motion.js';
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
  tips: [['dots', () => true, 'النقاط حول الصخرة: الفاتحة ظاهرة، والداكنة غارقة'], ['wait', () => true, 'المس السلطعون لينتظر نبضة في مكانه']],
  create(b, st, api) {
    let s, log, hop, shake, glow, tick, fly; const cx = p => p === LOW ? s0x : p === TOP ? topx : X + (p % W + .5) * CX, cy = p => p === LOW ? 752 : p === TOP ? 92 : Y + ((p / W | 0) + .5) * CY; let s0x = 215, topx = 215;
    const start = () => { s = { p: LOW, t: 0, got: 0 }; log = []; hop = shake = glow = tick = null; fly = []; s0x = topx = 215; }; start(); const tray = i => [84 + i * 39, 82];
    // the swell runs up the beach row by row, so the rocks do not all change at once
    const lag = p => api.calm ? 0 : (H - 1 - (p / W | 0)) * 34 + (p % W) * 9;
    function go(z) {
      const n = next(st, s, z), now = performance.now(); glow = null; if (!n) { if (z !== s.p) { shake = { t: now, z }; api.snd.splash(); if (z === TOP) api.say('ما زالت هناك لآلئ على الصخور'); } else { shake = { t: now, z }; api.snd.no(); api.say('هذه الصخرة تغرق الآن، تحرّك'); } b.wake(); return; }
      const a = [cx(s.p), cy(s.p)]; if (z === LOW && s.p !== LOW) s0x = cx(s.p); if (z === TOP) topx = cx(s.p); const wait = z === s.p; log.push(s); hop = { a, t: now, wait, d: Math.sign(cx(z) - a[0]) }; tick = { from: s.t, t: now };
      if (n.got !== s.got) { const i = Math.log2(n.got ^ s.got) | 0; fly.push({ i, x: cx(z), y: cy(z) - 3, t: now + (api.calm ? 0 : 250) }); setTimeout(() => { if (s.got >> i & 1) { api.snd.pearl(); b.burst(...tray(i), 10, { v: 80, r: 2.6, star: 1, life: .7, col: ['#fff', '#ffd9e4'] }); } }, api.calm ? 0 : 760); }
      for (let p = 0; p < N; p++) { const m = st.tide[p]; if (!m || m === 63) continue; const was = up(st, p, s.t), is = up(st, p, n.t); if (was !== is) b.wave(cx(p), cy(p), is ? 20 : 30, is ? 43 : 12, { flat: .84, wait: lag(p) / 1000 + (is ? .05 : .12), life: .6, o: .7 }); }
      s = n; api.snd.swell(); if (!wait) { api.snd.hop(); if (!api.calm) setTimeout(() => { if (s === n && z < N) b.wave(cx(z), cy(z) + 6, 24, 38, { flat: .8, life: .5 }); }, 280); } api.buzz(5); api.moves(log.length); if (z === TOP) api.win(760); b.wake();
    }
    return {
      idle: true, par: st.par, unit: 'نبضة', moves: () => log.length, reset: start, state: () => ({ s, log }), load(v) { s = v.s; log = v.log; }, tool: { icon: 'wait', label: 'انتظر', run: () => { if (!api.busy()) go(s.p); } },
      teach() { const z = st.sol[0]; return [[cx(z === LOW ? st.sol.find(q => q !== LOW) : z), cy(z === LOW ? st.sol.find(q => q !== LOW) : z)]]; }, first: 'المس صخرة مجاورة لتقفز، واجمع اللآلئ الثلاث',
      down(x, y) {
        if (api.busy() || s.p === TOP) return; let z; if (y > Y + H * CY + 4) z = LOW; else if (y < Y - 4) z = TOP; else { const c = Math.floor((x - X) / CX), r = Math.floor((y - Y) / CY); if (c < 0 || c >= W || r < 0 || r >= H) return; z = r * W + c; }
        if (!steps(s.p).includes(z)) return; if (z < N && !st.tide[z]) { shake = { t: performance.now(), z }; api.snd.splash(); b.burst(cx(z), cy(z), 10, { dir: -1.57, arc: 1.6, v: 120, g: 260, r: 2.6, col: ['#fff', '#d8fbf4'] }); return; } go(z);
      },
      undo() { if (log.length) { const was = s.t; s = log.pop(); hop = null; fly = []; tick = { from: was, t: performance.now() }; api.snd.swell(); api.moves(log.length); } },
      hint() { const r = route(st, s); if (!r) { api.say('لا طريق من هنا، تراجع خطوة أو أكثر'); api.flash('undo'); return; } glow = { z: r[0], t: performance.now() }; api.say(r[0] === s.p ? 'انتظر نبضة هنا' : 'الخطوة التالية هنا'); b.wake(); },
      solution: () => st.sol.map(z => () => go(z)), pace: 620,
      draw(g, now) {
        let live = false; const e0 = tick ? now - tick.t : 1e6; if (e0 < 1100) live = true; const sec = now / 1000, can = api.busy() ? [] : steps(s.p).filter(z => z !== s.p && next(st, s, z));
        // one long swell rolls up through the channel on every beat
        if (e0 < 620 && !api.calm) { const k = e0 / 620, y = Y + H * CY + 10 - k * (H * CY + 30), a = Math.sin(k * Math.PI) * .5; g.lineCap = 'round'; for (const [d, w, o] of [[0, 7, .55], [13, 3, .4], [25, 2, .25]]) { g.strokeStyle = `rgba(238,255,250,${a * o})`; g.lineWidth = w; g.beginPath(); for (let x = -10; x <= 440; x += 18) { const v = y + d + Math.sin(x / 47 + d + k * 4) * 5 + Math.sin(x / 110) * 6; x < 0 ? g.moveTo(x, v) : g.lineTo(x, v); } g.stroke(); } }
        for (let p = 0; p < N; p++) {
          const m = st.tide[p]; if (!m) continue; const x = cx(p), y = cy(p), lap = api.calm ? 0 : Math.sin(sec * 1.5 + p * 1.7); if (m === 63) b.put('fix', x, y);
          else {
            const is = up(st, p, s.t) ? 1 : 0, was = tick ? (up(st, p, tick.from) ? 1 : 0) : is, q = Math.max(0, (e0 - lag(p)) / 1000), f = api.calm ? 1 : is === was ? Math.min(1, q / .3) : is ? settle(q - .04, 1.9, .46) : ease((q - .06) / .34), k = was + (is - was) * f, a = Math.max(0, Math.min(1, k * 1.5)), v = (p * 7 + (p / W | 0)) % 3, soon = up(st, p, s.t + 1);
            if (k < 1) b.put('low' + v, x, y, { a: 1 - Math.min(1, k) * .7, s: 1 + lap * .012 }); if (!is && soon) b.put('up' + v, x, y + 5, { a: .3 * Math.min(1, f), s: .84 }); if (a > 0) { if (k > .9) { g.strokeStyle = `rgba(240,255,250,${.3 + lap * .14})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 3, 36.5 + lap * 1.6, 32 + lap * 1.4, 0, 0, 7); g.stroke(); } b.put('up' + v, x, y + (1 - k) * 9, { a, s: .82 + .18 * k }); }
            if (is && !soon) { const t = Math.min(1, f); g.globalAlpha = t; g.fillStyle = 'rgba(38,140,152,.42)'; g.beginPath(); g.ellipse(x, y + 1 + lap * 1.5, 27 + lap, 23 + lap, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(226,255,247,.9)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x, y - 1 + lap * 1.5, 21 + lap * 1.4, 16 + lap, 0, .3, 2.9); g.stroke(); g.globalAlpha = 1; }
            for (let i = 0; i < 6; i++) { const u = i / 6 * Math.PI * 2 - Math.PI / 2, on = m >> i & 1, dx = x + Math.cos(u) * 33, dy = y + Math.sin(u) * 30; g.fillStyle = '#0a3340'; g.beginPath(); g.arc(dx, dy, 4.3, 0, 7); g.fill(); g.fillStyle = on ? '#fff3cf' : '#22687a'; g.beginPath(); g.arc(dx, dy, 2.9, 0, 7); g.fill(); }
            // the pointer of the tide walks round the six beats
            const step = tick && !api.calm ? tick.from + (s.t - tick.from) * Math.min(1, settle(e0 / 1000, 2.6, .6)) : s.t, u = step / 6 * Math.PI * 2 - Math.PI / 2, on = m >> s.t % 6 & 1; g.fillStyle = '#0a3340'; g.beginPath(); g.arc(x + Math.cos(u) * 33, y + Math.sin(u) * 30, 6.8, 0, 7); g.fill(); g.fillStyle = on ? '#fff3cf' : '#2b7f93'; g.beginPath(); g.arc(x + Math.cos(u) * 33, y + Math.sin(u) * 30, 4.9, 0, 7); g.fill();
          }
          const i = st.pearls.indexOf(p); if (i >= 0 && !(s.got >> i & 1)) { const a = up(st, p, s.t) ? 1 : .5; b.put('pearl', x, y - 3, { lit: 1, s: 1.02, a }); const t = (sec * .55 + i * .33) % 1; if (!api.calm && a === 1 && t < .3) { const o = Math.sin(t / .3 * Math.PI), r = 6 * o; g.fillStyle = `rgba(255,255,255,${o})`; g.beginPath(); for (let j = 0; j < 8; j++) { const q = j % 2 ? r * .28 : r, h = j * Math.PI / 4; g.lineTo(x + 5 + Math.cos(h) * q, y - 9 + Math.sin(h) * q); } g.fill(); } }
        }
        const puls = api.calm ? 0 : Math.sin(sec * 3.4); for (const z of can) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.6; g.beginPath(); if (z < N) g.ellipse(cx(z), cy(z), 25 + puls, 22 + puls, 0, 0, 7); else g.ellipse(cx(s.p), cy(z), 20 + puls, 12 + puls * .6, 0, 0, 7); g.stroke(); }
        // pearls carried so far sit on the upper sand; a new one flies there
        for (let i = 0; i < 3; i++) b.put('pearl', ...tray(i), { lit: 1, s: .86, a: s.got >> i & 1 && !fly.some(o => o.i === i) ? 1 : .26 });
        let x = cx(s.p), y = cy(s.p) - 4, z = 0, sx = 1, sy = 1; if (hop) { const D = api.calm ? 1 : 290, e = now - hop.t, k = Math.min(1, e / D); live = true; if (k < 1) { const f = ease(k); x = hop.a[0] + (x - hop.a[0]) * f; y = hop.a[1] - 4 + (y + 4 - hop.a[1]) * f; z = Math.sin(k * Math.PI) * (hop.wait ? 8 : 27); const v = Math.cos(k * Math.PI); sy = 1 + .16 * Math.abs(v) * (k < .85 ? 1 : 0); sx = 2 - sy; } else { const q = ring((e - D) / 1000, 3.6, .24) * .24; sy = 1 - q; sx = 1 + q * .8; if (e - D > 700 || api.calm) hop = null; } } else if (!api.calm) { const q = Math.sin(sec * 2.2) * .018; sy = 1 + q; sx = 1 - q; }
        if (shake) { const k = (now - shake.t) / 380; if (k < 1) { live = true; x += Math.sin(k * 25) * 5 * (1 - k); if (shake.z < N && shake.z !== s.p) { const u = cx(shake.z), v = cy(shake.z); g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 3; for (const q of [12, 24]) { g.beginPath(); g.ellipse(u, v, q + k * 16, (q + k * 16) * .8, 0, 0, 7); g.stroke(); } } } else shake = null; }
        g.fillStyle = `rgba(14,40,44,${.3 - z * .006})`; g.beginPath(); g.ellipse(x, y + 17, 19 - z * .25, 7 - z * .1, 0, 0, 7); g.fill(); g.save(); g.translate(x, y + 16 - z); g.rotate(hop && z ? hop.d * .12 * Math.cos((now - hop.t) / 290 * Math.PI) : 0); g.scale(sx, sy); b.put('crab', 0, -16, { lit: 1, s: .92 }); g.restore();
        fly = fly.filter(o => now - o.t < 510); for (const o of fly) { live = true; const k = ease((now - o.t) / 510), [u, v] = tray(o.i); b.put('pearl', o.x + (u - o.x) * k, o.y + (v - o.y) * k - Math.sin(k * Math.PI) * 34, { lit: 1, s: 1.02 + Math.sin(k * Math.PI) * .45 }); }
        if (glow) { live = api.pulse(g, glow.z >= N ? cx(s.p) : cx(glow.z), cy(glow.z), 30, now - glow.t) || live; } return live;
      }
    };
  }
};
