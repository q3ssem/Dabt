// فصل المرايا: لمسة تدير المرآة في العالمين، وكل عالم يراها معكوسة. الشعاع يخرج من فانوس كل واحد.
import * as R from './rules.mjs'; import { at as img } from './art.mjs'; import { home } from './house.mjs'; import { rooms, xy, cellAt, person, memory, halo, INK } from './parts.mjs';
const RAY = ['255,206,92', '130,232,255'];
export const scene = (g, b, api) => rooms(g, b, api, true);
export default function make(api) {
  const { snd } = api, H = home(api); let ang = [], vel = [], glow = null, joy = 0, lit = [0, 0], t0 = 0; const want = i => ang[i] === undefined ? 0 : ang[i].to;
  const reset = () => { ang = api.st.mir.map((_, i) => { const a = api.s >> i & 1 ? -45 : 45; return { x: a, to: a }; }); vel = ang.map(() => 0); };
  const flip = i => { if (api.over) return; glow = null; const s = R.apply(api.st, api.s, i), was = [0, 1].map(r => R.beam(api.st, api.s, r)); ang[i].to += 90; snd.cut('dull', { len: .16, vol: .5, rate: 1.25 }); snd.tone(660 + i * 34, .35, .05); api.commit(s); [0, 1].forEach(r => { const b = R.beam(api.st, s, r); if (b.gem && !was[r].gem) snd.tone(r ? 784 : 880, .5, .1); if (b.ok && !was[r].ok) snd.seal(); }); t0 = performance.now(); };
  return {
    get idle() { return ang.every((a, i) => Math.abs(a.x - a.to) < .5 && Math.abs(vel[i]) < 1); }, sync(full) { if (full || ang.length !== api.st.mir.length) { reset(); joy = 0; } else api.st.mir.forEach((_, i) => { const a = ang[i], up = api.s >> i & 1 ? -45 : 45; while (((a.to - up) % 180 + 180) % 180) a.to += 90; }); glow = null; }, rush() { ang.forEach((a, i) => { a.x = a.to; vel[i] = 0; }); snd.stop(); },
    down(x, y) { let b = null, d = 30; api.st.mir.forEach((c, i) => { for (const r of [0, 1]) { const [u, w] = xy(r, c), e = Math.hypot(u - x, w - y); if (e < d) { d = e; b = i; } } }); if (b !== null) flip(b); else if (cellAt(x, y)) api.say('المس مرآة لتديرها'); }, move() {}, up() {},
    tick(dt) { let live = !api.calm.matches; ang.forEach((a, i) => { vel[i] += ((a.to - a.x) * 210 - vel[i] * 19) * dt; a.x += vel[i] * dt; if (Math.abs(a.to - a.x) < .3 && Math.abs(vel[i]) < 2) { a.x = a.to; vel[i] = 0; } else live = true; }); if (api.over && joy < 1) { joy = Math.min(1, joy + dt * .8); live = true; } if (glow && performance.now() - glow.t > 3200) glow = null; return live || !!glow; },
    async play(i) { flip(i); await new Promise(q => setTimeout(q, 330)); }, glow(m) { glow = { m, t: performance.now() }; },
    draw(g, now, line) { line(); if (api.st.set) { H.still(g, now); H.light(g, now); }
      const st = api.st, turning = ang.some((a, i) => Math.abs(a.x - a.to) > 14), fl = api.calm.matches ? 1 : .88 + .12 * Math.sin(now / 90);
      for (const r of [0, 1]) {
        const b = R.beam(st, api.s, r), pts = b.path.map(c => xy(r, c)), [ex, ey] = pts[pts.length - 1]; if (!b.end && b.out !== undefined) pts.push([ex + R.DX[b.out] * 24, ey + R.DY[b.out] * 24]); const c = RAY[r];
        st.mir.forEach(m => { const [x, y] = xy(r, m); g.fillStyle = 'rgba(15,8,3,.35)'; g.beginPath(); g.ellipse(x + 2, y + 6, 21, 20, 0, 0, 7); g.fill(); img(g, r ? 'mirror_base_b' : 'mirror_base_a', x, y); g.fillStyle = r ? 'rgba(18,34,52,.72)' : 'rgba(52,26,8,.72)'; g.beginPath(); g.arc(x, y, 13.5, 0, 7); g.fill(); });
        if (!turning) { g.save(); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = api.night ? 'lighter' : 'source-over'; const P = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }; if (!api.night) { g.strokeStyle = r ? 'rgba(10,60,90,.55)' : 'rgba(120,60,0,.5)'; g.lineWidth = 8; P(); } for (const [w, a] of [[17, .2], [9, .45], [4, .95]]) { g.strokeStyle = `rgba(${c},${a * fl})`; g.lineWidth = w; P(); } g.strokeStyle = 'rgba(255,255,245,.95)'; g.lineWidth = 1.8; g.setLineDash([12, 16]); g.lineDashOffset = -now / 26; P(); g.restore(); halo(g, ...pts[pts.length - 1], b.end ? 40 : 22, c, b.end ? .8 : .7); }
        st.mir.forEach((m, i) => { const [x, y] = xy(r, m), a = (r ? -1 : 1) * ang[i].x * Math.PI / 180, hot = glow?.m === i; if (hot) { g.strokeStyle = '#ffd84d'; g.lineWidth = 4; g.beginPath(); g.arc(x, y + 1, 25 + Math.sin(now / 150) * 2.5, 0, 7); g.stroke(); } g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(15,8,3,.4)'; g.fillRect(-18, 1, 37, 8); img(g, 'mirror', 0, 0); g.restore(); });
        const [gx, gy] = xy(r, st.gem[r]), y = gy + Math.sin(now / 380 + r) * 2; halo(g, gx, y, b.gem ? 38 : 27, b.gem ? c : '255,244,205', b.gem ? 1 : .8); memory(g, r ? 'photoR' : 'photoL', gx, y, b.gem ? 1.55 : 1.4);
        const [px, py] = xy(r, st.src[r][0]), d = st.src[r][1]; g.save(); g.translate(px, py); person(g, r, d === 3 ? -1 : 1, 0); g.restore(); const lx = px + R.DX[d] * 15, ly = py + R.DY[d] * 13 + 2; halo(g, lx, ly, 20, c, .95); g.fillStyle = '#fffbe4'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.roundRect(lx - 5, ly - 7, 10, 13, 3); g.fill(); g.stroke();
        const [u, w] = xy(r, st.rift), e = now / 1700 % 1; g.strokeStyle = `rgba(${r ? '255,176,80' : '60,225,210'},${.8 * (1 - e)})`; g.lineWidth = 2.5; g.beginPath(); g.arc(u, w, 21 + e * 11, 0, 7); g.stroke(); if (b.ok) halo(g, u, w, 44, c, .75);
        if (joy) halo(g, u, w, 30 + joy * 260, c, .55 * joy);
      }
    }
  };
}
