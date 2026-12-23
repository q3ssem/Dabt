// The harbour: painted boats with lamps, wakes on the water, a bank of mist. It reads the rules and changes nothing in them.
import { place, pic, put, button, line, glow } from '../../engines/paint/1/play.js';
import { rng } from '../../engines/paint/1/kit.js';
import { sky, sea, quay, lighthouse, hills, row, boat, palm, bush } from '../../engines/paint/1/scene.js';
import { ground, rock, coil, barrel } from '../../engines/paint/1/clutter.js';
const HULL = '#a4472f';
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { sky(g, X, 184, { sun: [120, 150, 20] }); hills(g, X, 186, 34, '#a98a6a', 6); row(g, { ...X, L: 250 }, 186, 38, { seed: 5, k: .5 }); sea(g, X, 184, 790, '#358c98'); lighthouse(g, 56, 214, 118, X.n); g.beginPath(); g.ellipse(56, 216, 70, 14, 0, 0, 7); g.fillStyle = '#c9a676'; g.globalCompositeOperation = 'destination-over'; g.fill(); g.globalCompositeOperation = 'source-over'; quay(g, X, 776); }, {
    lamps: () => [[56, 108, 130, 1], [26, 760, 130, .7], [404, 760, 130, .7], [215, 470, 330, .6, '#a9c6ff']],
    dress(g, X) { g.save(); g.beginPath(); g.ellipse(56, 216, 70, 14, 0, 0, 7); g.clip(); ground(g, X, 196, 234, 'sand', 1); g.restore(); g.beginPath(); g.ellipse(56, 218, 76, 17, 0, -.2, 3.3); line(g, 3, 'rgba(240,255,250,.7)'); for (const [x, y, r, s] of [[8, 224, 9, 3], [100, 222, 8, 5], [116, 226, 5, 6]]) rock(g, x, y, r, s); palm(g, 92, 216, 40, .42); bush(g, 28, 210, .3, '', 3); coil(g, 372, 850, .8); barrel(g, 34, 868, .82); }
  });
  const spr = lit => pic('mb' + lit, 100, 116, g => { g.translate(0, 12); boat(g, 1.02, { hull: HULL, lamp: lit }); });
  const mist = () => pic('mist', 230, 620, g => { const R = rng(8); for (let i = 0; i < 46; i++) { const a = -115 + 40 + R() * 150, b = -270 + R() * 540, r = 34 + R() * 34, q = g.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, 'rgba(236,243,240,.62)'); q.addColorStop(1, 'rgba(236,243,240,0)'); g.fillStyle = q; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } }, 1);
  function wake(g, b, sc) { const w = b.wk, n = w.length; if (n < 3) return; const v = Math.min(1, w[n - 1][2] / 130), side = k => w.map(([x, y], i) => { const [p, q] = w[Math.max(0, i - 1)], [u, z] = w[Math.min(n - 1, i + 1)], d = Math.atan2(z - q, u - p) + k * 1.571, r = ((1 - i / n) * 19 + 6) * sc; return [x + Math.cos(d) * r, y + Math.sin(d) * r * .55]; }), A2 = side(1), B2 = side(-1); g.lineCap = g.lineJoin = 'round'; for (let i = 1; i < n; i++) { const a = (i / n) ** 1.5 * v; g.beginPath(); g.moveTo(...A2[i - 1]); g.lineTo(...A2[i]); g.lineTo(...B2[i]); g.lineTo(...B2[i - 1]); g.closePath(); g.fillStyle = `rgba(214,250,242,${a * .2})`; g.fill(); g.strokeStyle = `rgba(244,255,252,${a * .78})`; g.lineWidth = 1 + a * 1.8; g.beginPath(); g.moveTo(...A2[i - 1]); g.lineTo(...A2[i]); g.moveTo(...B2[i - 1]); g.lineTo(...B2[i]); g.stroke(); } }
  return {
    body: { r: 66, tall: 1.25 },
    on: {
      knock({ x, y }) { bits.add(x, y + 26 * W.small, 5, { v: 70, r: 2.2, g: 160, life: .45, col: ['#f2fffb', '#bfeee6'] }); },
      right(l) { for (const b of l) bits.add(b.x, b.y - 10, 9, { v: 90, r: 2.8, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, W, now, dt) {
      const { boats: B, phase, small: sc } = W; for (const b of B) wake(g, b, sc);
      for (const b of B.slice().sort((a, b) => a.y - b.y)) {
        const lit = (phase === 'show' || phase === 'end') && b.hot, y = b.y + (api.calm ? 0 : Math.sin(now / 420 + b.ph) * 2.4), z = sc; g.beginPath(); g.ellipse(b.x + 7 * z, y + 38 * z, 42 * z, 9 * z, 0, 0, 7); g.fillStyle = 'rgba(8,44,58,.42)'; g.fill(); g.save(); g.translate(b.x + 3 * z, y + 40 * z); g.scale(1, -.42); g.globalAlpha = .2; put(g, spr(0), 0, 0, z, 0); g.restore();
        const ring = (f, c) => { g.beginPath(); g.ellipse(b.x, y + 2, 47 * z, 50 * z, 0, 0, 7); g.fillStyle = f; g.fill(); line(g, 3, c); }; if (b.pick || lit) { const bad = phase === 'end' && b.pick && !b.hot; ring(phase === 'end' ? (bad ? 'rgba(226,88,60,.42)' : 'rgba(110,200,120,.4)') : 'rgba(255,226,130,.34)', phase === 'end' ? (bad ? '#e2583c' : '#7fd08a') : '#ffe28a'); }
        g.save(); g.translate(b.x, y - 2); g.rotate(api.calm ? 0 : b.h + Math.sin(now / 600 + b.ph) * .035 + Math.sin(now / 45) * .07 * (b.k || 0)); g.scale(Math.abs(b.f) < .18 ? .18 * b.fd : b.f, 1); put(g, spr(lit ? 1 : 0), 0, 0, (1 + b.pop * .1) * z, 0); g.restore(); g.beginPath(); g.ellipse(b.x, y + 34 * z, 40 * z, 6 * z, 0, .25, 2.9); g.strokeStyle = 'rgba(244,255,252,.75)'; g.lineWidth = 2.2; g.stroke();
      }
      if (W.fog && phase === 'go') { g.save(); g.beginPath(); g.rect(-60, 196, 560, 576); g.clip(); put(g, mist(), W.fog.x, 484, 1, 0); g.restore(); }
      P.light(g, now); if (phase === 'show') { g.globalCompositeOperation = 'lighter'; for (const b of B) if (b.hot) glow(g, b.x - 30 * sc * b.f, b.y - 8 * sc, 40 + Math.sin(now / 120) * 3, '#ffcf5e', .7); g.globalCompositeOperation = 'source-over'; }
      if (phase === 'pick') button(g, { ...W.done, t: W.picked < W.k ? api.word('left', W.picked, W.k) : api.word('done') }); bits.draw(g, dt);
    }
  };
};
