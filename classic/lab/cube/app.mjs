// المكعب المختوم: الحركة والعرض. إسقاط متوازٍ حقيقي لمكعب ينقلب على حافته.
import * as R from './rules.mjs'; import { STAGES } from './stages.mjs'; import { start, grain, rr, clamp } from './kit.mjs';
const C = 62, X = 29, Y = 168, SP = .84, CP = .543, SZ = .9, CY = C * SP;
export const HUES = ['#f0a81c', '#6d8df0', '#e4552f', '#18a7ae', '#d25aa5', '#6aa83a'];
/** الأختام الستة في مربع من −1 إلى 1 */
export function seal(g, i, r = 1) {
  g.beginPath(); const T = Math.PI * 2;
  if (i === 0) { for (let q = 0; q < 16; q++) { const a = q / 16 * T, m = (q % 2 ? .62 : 1) * r; g.lineTo(Math.sin(a) * m, -Math.cos(a) * m); } g.closePath(); }
  else if (i === 1) { g.arc(-.05 * r, 0, .95 * r, .85, T - .85); g.arc(.42 * r, 0, .72 * r, T - 1.35, 1.35, true); g.closePath(); }
  else if (i === 2) { for (let q = 0; q < 10; q++) { const a = q / 10 * T, m = (q % 2 ? .45 : 1.05) * r; g.lineTo(Math.sin(a) * m, -Math.cos(a) * m); } g.closePath(); }
  else if (i === 3) { g.moveTo(0, -r); g.bezierCurveTo(.25 * r, -.45 * r, .75 * r, -.05 * r, .75 * r, .32 * r); g.arc(0, .32 * r, .72 * r, 0, Math.PI); g.bezierCurveTo(-.75 * r, -.05 * r, -.25 * r, -.45 * r, 0, -r); g.closePath(); }
  else if (i === 4) { for (let q = 0; q < 4; q++) { const a = q * T / 4; g.moveTo(0, 0); g.ellipse(Math.cos(a) * .52 * r, Math.sin(a) * .52 * r, .5 * r, .36 * r, a, 0, T); } }
  else { g.moveTo(0, -.95 * r); g.lineTo(.98 * r, .75 * r); g.lineTo(-.98 * r, .75 * r); g.closePath(); }
}
const px = (x, y, z) => [X + x * C, Y + y * CY - z * C * CP], cxy = p => [p % R.W + .5, (p / R.W | 0) + .5];
function scene(g, b, api) {
  const nt = api.night, st = api.st, wg = g.createLinearGradient(0, b.y, 0, b.y + b.h); for (const [t, c] of nt ? [[0, '#071d2b'], [.5, '#0c3341'], [1, '#06141f']] : [[0, '#2f97a3'], [.5, '#4fb6b8'], [1, '#2a8794']]) wg.addColorStop(t, c); g.fillStyle = wg; g.fillRect(b.x, b.y, b.w, b.h);
  g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = b.x + (i * 97.3 % b.w), y = b.y + (i * 61.7 % b.h), w = 14 + i % 5 * 9; g.strokeStyle = nt ? `rgba(120,200,220,${.05 + i % 3 * .03})` : `rgba(255,255,255,${.10 + i % 3 * .06})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5, x + w, y); g.stroke(); }
  const has = p => p >= 0 && !st.holes.includes(p), H = 20, tile = nt ? ['#5d6b7a', '#546170'] : ['#f3ead6', '#e9dcc1'], side = nt ? '#2b3744' : '#b49b74';
  g.fillStyle = nt ? 'rgba(0,0,0,.35)' : 'rgba(5,50,62,.32)'; for (let p = 0; p < R.W * R.H; p++) if (has(p)) { const [x, y] = px(p % R.W, p / R.W | 0, 0); g.fillRect(x + 8, y + 30, C, CY); }
  for (let p = 0; p < R.W * R.H; p++) if (has(p)) { const cx = p % R.W, cy = p / R.W | 0, [x, y] = px(cx, cy, 0);
    if (!has(R.step(p, 2))) { const q = g.createLinearGradient(0, y + CY, 0, y + CY + H); q.addColorStop(0, side); q.addColorStop(1, nt ? '#17202a' : '#7d6644'); g.fillStyle = q; g.fillRect(x, y + CY - 1, C, H); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + CY + 8, C, 1.5); }
    g.fillStyle = tile[(cx + cy) % 2]; g.fillRect(x, y, C + .4, CY + .4); g.strokeStyle = nt ? 'rgba(12,20,30,.6)' : 'rgba(120,92,50,.38)'; g.lineWidth = 1.4; g.strokeRect(x + .7, y + .7, C - 1.4, CY - 1.4); g.strokeStyle = nt ? 'rgba(200,220,240,.10)' : 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(x + 3, y + 3); g.lineTo(x + C - 3, y + 3); g.stroke(); grain(g, x, y, C, CY, nt ? .10 : .07, .8); }
}
function make(api) {
  const { snd } = api; let r = null, held = null, peek = 0, peekOn = false, wob = 0, lit = [], glow = null, pressed = null; const M = () => R.ORI[api.s.o];
  const begin = (d, auto = false) => { if (!R.apply(api.st, api.s, d)) return null; peek = 0; peekOn = false; r = { d, a: 0, w: 0, auto, want: 0 }; snd.cut('scrape', { from: Math.random() * 3, len: .12, vol: .3, rate: .7, low: 2600 }); return r; };
  const fin = ok => { const d = r.d; r = null; snd.cut('hit', { len: ok ? .5 : .2, vol: ok ? .95 : .4, rate: .8 }); if (!ok) return; const o = api.s.m, n = R.apply(api.st, api.s, d); api.bump(.35); const [x, y] = px(...cxy(n.p), 0); api.puff(x, y + 16, 6, api.night ? '150,170,190' : '220,205,170'); if (n.m !== o) { pressed = { p: n.p, t: 0 }; snd.seal(); snd.cut('dull', { len: .22, vol: .8, rate: .6 }); } if (held) { const [u, v] = px(...cxy(n.p), 0); held.cx = u; held.cy = v; } api.commit(n); };
  return {
    sync(full) { r = held = null; peek = 0; peekOn = false; glow = null; if (full) lit = api.st.goals.map((_, i) => api.s.m >> i & 1); },
    rush() { if (r) { if (r.a > .5) fin(true); else r = null; } held = null; },
    down(x, y) { glow = null; const [u, v] = px(...cxy(api.s.p), 0); held = { x, y, x0: x, y0: y, cx: u, cy: v, dx: x - u, dy: y - v, t: performance.now() }; },
    move(x, y) { if (held) { held.x = x; held.y = y; } },
    up() { if (held && !r && performance.now() - held.t < 260 && Math.hypot(held.x - held.x0, held.y - held.y0) < 9) { peekOn = !peekOn; snd.cut('dull', { len: .1, vol: .3, rate: .7 }); } held = null; },
    tick(dt) {
      let live = false; const grab = () => { let u = held.x - held.dx - held.cx, v = held.y - held.dy - held.cy; return [u / (C * .95), v / (CY * .95)]; };
      if (!r && held) { const [u, v] = grab(), a = Math.abs(u) > Math.abs(v) ? [u > 0 ? 1 : 3, Math.abs(u)] : [v > 0 ? 2 : 0, Math.abs(v)], b = Math.abs(u) > Math.abs(v) ? [v > 0 ? 2 : 0, Math.abs(v)] : [u > 0 ? 1 : 3, Math.abs(u)]; if (a[1] > .24 && !begin(a[0])) { if (b[1] > .55) begin(b[0]); else if (!held.no) { held.no = true; wob = 1; snd.cut('dull', { len: .15, vol: .5, rate: .55 }); } } }
      if (r) { live = true; let f; if (r.auto) f = 1; else if (held) { const [u, v] = grab(); f = clamp((u * R.DX[r.d] + v * R.DY[r.d]) * 1.12, 0, 1); } else f = null;
        const top = r.a > Math.PI / 4, grav = (top ? 1 : -1) * 13 * Math.abs(Math.sin(r.a - Math.PI / 4)) + (top ? 2 : -1.2), pull = f === null ? 0 : clamp((f * Math.PI / 2 - r.a) * 60, -22, 30); r.w += (pull + grav - r.w * (f === null ? .6 : 5)) * dt * 1.25; r.a += r.w * dt; if (r.a >= Math.PI / 2) fin(true); else if (r.a <= 0) { if (f === null || f < .05) { if (r.w < -1) fin(false); else r = null; } else { r.a = 0; r.w = Math.max(0, r.w); } } }
      const pk = peekOn ? 1 : 0; if (Math.abs(pk - peek) > .004) { peek += (pk - peek) * Math.min(1, dt * 7); live = true; } else peek = pk;
      if (wob) { wob = Math.max(0, wob - dt * 3.4); live = true; } if (pressed) { pressed.t += dt * 1.6; if (pressed.t > 1) pressed = null; live = true; }
      api.st.goals.forEach((_, i) => { const w = api.s.m >> i & 1; if (Math.abs(w - lit[i]) > .01) { lit[i] += (w - lit[i]) * Math.min(1, dt * 7); live = true; } else lit[i] = w; }); if (glow) { live = true; if (performance.now() - glow.t > 3200) glow = null; } return live;
    },
    async play(d) { begin(d, true); api.wake(); while (r) await new Promise(q => setTimeout(q, 16)); }, glow(m) { glow = { m, t: performance.now() }; },
    draw(g, now) {
      const nt = api.night, s = api.s, st = api.st;
      st.goals.forEach(([p, f], i) => { const [x, y] = px(...cxy(p), 0); g.save(); g.translate(x, y); g.scale(1, SP); if (lit[i]) { const q = g.createRadialGradient(0, 0, 8, 0, 0, 44); q.addColorStop(0, `rgba(255,200,60,${.85 * lit[i]})`); q.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = q; g.fillRect(-44, -44, 88, 88); }
        rr(g, -25, -25, 50, 50, 9); g.fillStyle = lit[i] > .5 ? '#ffd45a' : nt ? '#2a3441' : '#bfa77c'; g.fill(); g.strokeStyle = lit[i] > .5 ? '#a86a08' : nt ? '#141b24' : '#8b7145'; g.lineWidth = 2.5; g.stroke(); g.save(); g.scale(17, 17); seal(g, f); g.restore(); g.fillStyle = lit[i] > .5 ? '#8a4f00' : HUES[f]; g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.stroke(); g.restore(); });
      if (pressed) { const [x, y] = px(...cxy(pressed.p), 0), e = pressed.t; g.strokeStyle = `rgba(255,214,90,${1 - e})`; g.lineWidth = 6 * (1 - e) + 1; g.beginPath(); g.ellipse(x, y, 26 + e * 46, (26 + e * 46) * SP, 0, 0, 7); g.stroke(); }
      // المكعب
      const [cx, cy] = cxy(s.p), d = r ? r.d : 0, a = r ? r.a : peek * 1.12, D = [R.DX[d], R.DY[d], 0], co = Math.cos(a), si = Math.sin(a), h = SZ / 2, m = M(), sl = (1 - SZ) * (r ? r.a / (Math.PI / 2) : 0), W = Math.sin(now / 22) * wob * .035;
      const place = v => { const q = [v[0] * h - D[0] * h, v[1] * h - D[1] * h, v[2] * h + h], w = R.spin(q, d, co, si); return px(cx + W + D[0] * (h + sl) + w[0], cy + D[1] * (h + sl) + w[1], w[2]); };
      const [gx, gy] = px(cx + D[0] * Math.min(1, a / 1.57) * (r ? 1 : 0), cy + D[1] * Math.min(1, a / 1.57) * (r ? 1 : 0), 0); g.save(); g.translate(gx + 7, gy + 7); g.filter = 'none'; for (let q = 0; q < 4; q++) { g.fillStyle = nt ? 'rgba(0,0,0,.16)' : 'rgba(60,40,10,.10)'; const e = C * SZ / 2 + 7 - q * 3; rr(g, -e, -e * SP, e * 2, e * 2 * SP, 9); g.fill(); } g.restore();
      R.FACE.forEach((f, i) => { const n = R.spin(R.turn(m, f[0]), d, co, si); if (n[1] * CP + n[2] * SP < .02) return; const N = R.turn(m, f[0]), U = R.turn(m, f[1]), Q = R.turn(m, f[2]), o = place(N), u = place(N.map((v, j) => v + U[j])), w = place(N.map((v, j) => v + Q[j])), L = clamp(.52 + n[2] * .42 + n[1] * .06 - n[0] * .16, .2, 1);
        g.save(); g.transform(u[0] - o[0], u[1] - o[1], w[0] - o[0], w[1] - o[1], o[0], o[1]); const mix = (A, B) => `rgb(${A.map((v, j) => v + (B[j] - v) * L | 0).join()})`; g.fillStyle = mix([22, 20, 30], [84, 78, 98]); g.fillRect(-1.005, -1.005, 2.01, 2.01); g.strokeStyle = mix([92, 60, 14], [232, 178, 74]); g.lineWidth = .11; g.strokeRect(-.93, -.93, 1.86, 1.86); g.fillStyle = mix([18, 16, 24], [54, 49, 66]); rr(g, -.74, -.74, 1.48, 1.48, .22); g.fill(); seal(g, i, .56); g.fillStyle = HUES[i]; g.fill(); g.fillStyle = `rgba(10,8,20,${(1 - L) * .55})`; g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .045; g.stroke(); g.restore(); });
      if (glow) { const e = (now - glow.t) / 800 % 1, q = glow.m, u = R.DX[q], v = R.DY[q], [x, y] = px(cx + u * (.78 + e * .35), cy + v * (.78 + e * .35), 0); g.save(); g.translate(x, y - (q === 0 ? 14 : 0)); g.scale(1, SP); g.rotate(q * Math.PI / 2); g.beginPath(); g.moveTo(0, -15); g.lineTo(15, 5); g.lineTo(6, 5); g.lineTo(6, 14); g.lineTo(-6, 14); g.lineTo(-6, 5); g.lineTo(-15, 5); g.closePath(); g.fillStyle = '#ffd84d'; g.fill(); g.strokeStyle = '#3d2606'; g.lineWidth = 2.5; g.stroke(); g.restore(); }
    }
  };
}
export const DEF = { id: 'cube', rev: 1, title: 'المكعب المختوم', won: 'خُتمت كل النقوش', help: 'اختم كل نقش بوجهه. اضغط المكعب لترى أسفله', unit: 'الدحرجات', base: import.meta.url, sounds: ['scrape', 'hit', 'dull'], color: { day: '#3aa0a9', night: '#0a2836' }, top: 138, bottom: 668, stages: STAGES, rules: R, scene, make };
export const run = o => start(DEF, o);
