// The breath of the window, painted: the latches above, the pockets under them, and the round shutter below with its roads on both its sides. Every road wears a small map of what is above it: the pockets it fills, or the pockets it empties and the latch they go to.
// The road where the shutter stands is seen in pipes. A row of points says how much a pocket can hold and how much it holds, and how much a latch wants: exactly that.
import * as R from './rules.js'; import SAY from './text.js'; import { load, put, back, spark, ring, H } from './pieces.js'; import { clamp, rr, wrap } from '../../../../engines/lab/3/kit.js';
const INK = '#3a2414', CREAM = '#fff1d2', LIT = '#ffd84d', PX = j => 85 + j * 130, LY = 105, BY = 247, LOW = 331, HIGH = 163, CX = 215, CY = 445, HOLE = Math.atan2(-30, -42), PUMP = [205, 551], DRAIN = [332, 556];
/** where the roads stand round the shutter: the left side upwards, then the right side downwards */
const road = (st, i) => { const n = st.ports.length, a = Math.ceil(n / 2), left = i < a, m = left ? a : n - a, k = left ? i : i - a, gap = m > 2 ? 58 : 64, y = CY + (k - (m - 1) / 2) * gap * (left ? -1 : 1), t = Math.atan2((y - CY) * .8, left ? -72 : 72); return { x: left ? 78 : 352, y, t }; };
const plate = (g, x, y, w, h, night, on, r = 12) => { g.fillStyle = on ? (night ? '#5a4a1c' : '#7a4a12') : night ? '#141a2c' : INK; g.strokeStyle = on ? LIT : night ? '#9c8f6c' : '#f3dca6'; g.lineWidth = on ? 3 : 1.8; rr(g, x - w / 2, y - h / 2, w, h, r); g.fill(); g.stroke(); };
/** a row of points on a plate: of, how many; full, how many are lit */
const pips = (g, x, y, of, full, night, done) => { plate(g, x, y, of * 15 + 9, 21, night, false, 10.5); for (let i = 0; i < of; i++) { g.beginPath(); g.arc(x + (i - (of - 1) / 2) * 15, y, 5.4, 0, 7); g.fillStyle = done ? '#9fd27a' : i < full ? LIT : night ? '#0a0d18' : '#1c0e05'; g.fill(); g.strokeStyle = done || i < full ? '#fff6d8' : night ? '#a89a72' : '#d9bd84'; g.lineWidth = 1.7; g.stroke(); } };
const pipe = (g, x0, y0, x1, y1, night) => { const v = x0 === x1, a = v ? Math.min(y0, y1) : Math.min(x0, x1), b = v ? Math.max(y0, y1) : Math.max(x0, x1); if (b - a < 2) return; put(g, 'pipe', v ? x0 : (a + b) / 2, v ? (a + b) / 2 : y0, { night, w: b - a + (v ? 0 : 14), h: 17, r: v ? Math.PI / 2 : 0, shade: 2, cut: b - a < 34 ? [10, 24] : undefined }); };
const small = (g, st, i, night, on) => { // the map a road wears
  const { x, y } = road(st, i), [how, P, k] = st.ports[i], out = how === 'out', X = j => x + (j - 1) * 30, by = y + 13, ly = y - 17; plate(g, x, y, 100, 54, night, on);
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = LIT; g.lineWidth = 3; const mid = y - 2; g.beginPath(); for (const j of P) { if (out) { g.moveTo(X(j), by - 7); g.lineTo(X(j), mid); g.lineTo(X(k), mid); } else { g.moveTo(x, y - 21); g.lineTo(x, y - 13); g.lineTo(X(j), y - 13); g.lineTo(X(j), y); } } if (out) { g.moveTo(X(k), mid); g.lineTo(X(k), ly + 7); g.moveTo(X(k) - 4.5, ly + 11); g.lineTo(X(k), ly + 6.5); g.lineTo(X(k) + 4.5, ly + 11); } else for (const j of P) { g.moveTo(X(j) - 4.5, y - 4); g.lineTo(X(j), y + .5); g.lineTo(X(j) + 4.5, y - 4); } g.stroke();
  for (let j = 0; j < 3; j++) { const has = P.includes(j); g.beginPath(); g.moveTo(X(j) - 4, by - 7); g.lineTo(X(j) + 4, by - 7); g.quadraticCurveTo(X(j) + 13, by + 9, X(j) + 6, by + 9); g.lineTo(X(j) - 6, by + 9); g.quadraticCurveTo(X(j) - 13, by + 9, X(j) - 4, by - 7); g.closePath(); g.fillStyle = has ? '#e08a5c' : 'rgba(255,241,210,.14)'; g.fill(); g.strokeStyle = has ? CREAM : 'rgba(255,241,210,.4)'; g.lineWidth = 1.5; g.stroke(); if (out) { rr(g, X(j) - 9, ly - 5, 18, 10, 3); g.fillStyle = j === k ? LIT : 'rgba(255,241,210,.12)'; g.fill(); g.strokeStyle = j === k ? CREAM : 'rgba(255,241,210,.4)'; g.stroke(); } }
};
function scene(g, b, api) { const { st, night } = api; back(g, b, night); st.ports.forEach((_, i) => { const { x, y, t } = road(st, i); for (const [c, w] of [[INK, 9], [night ? '#8b7a4a' : '#d9a640', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(CX + Math.cos(t) * 62, CY + Math.sin(t) * 62); g.lineTo(x < CX ? x + 49 : x - 49, y); g.stroke(); } }); }
function make(api) {
  const { snd } = api; let an = 0, sw = 0, fill = [], mv = null, hold = null, bad = null, glow = null; const st = () => api.st, aim = p => wrap(road(st(), p).t - HOLE);
  const no = (x, y, word) => { bad = { x, y, t: 1 }; snd.cut('dull', { len: .18, vol: .4, rate: .7 }); api.say(SAY[word], 2400); api.wake(); };
  const act = m => { if (m === 'p') { mv = { m, k: 0, len: .62 }; snd.cut('wave', { len: .55, vol: .5, rate: 1.5 }); snd.cut('creak', { len: .25, vol: .25, rate: 1.3 }); } else { mv = { m, k: 0, len: .34, a: an, by: wrap(aim(m) - an) }; snd.cut('creak', { len: .3, vol: .3 }); } api.wake(); };
  const done = () => { const { m } = mv, was = api.s; mv = null; sw = 0; api.commit(R.apply(st(), was, m)); an = aim(api.s[0]); if (m === 'p' && st().ports[was[0]][0] === 'out') { if (api.s[1] > was[1]) snd.seal(); else { bad = { x: DRAIN[0], y: DRAIN[1], t: .7, soft: 1 }; api.say(SAY.drain, 2200); } } };
  const pump = () => { const w = R.why(st(), api.s, 'p'); glow = null; if (!w) return act('p'); const [, P] = st().ports[api.s[0]]; sw = .5; no(PX(P[0]), BY, w); if (P.length > 1) bad.more = P.slice(1).map(j => [PX(j), BY]); };
  const at = (x, y) => { for (let i = 0; i < st().ports.length; i++) { const q = road(st(), i); if (Math.abs(x - q.x) < 54 && Math.abs(y - q.y) < 29) return { i }; } if (Math.abs(x - PUMP[0]) < 52 && Math.abs(y - PUMP[1]) < 40) return { pump: 1 }; if (Math.hypot(x - CX, y - CY) < 64) return { disc: 1, t: Math.atan2(y - CY, x - CX), an }; return null; };
  return {
    get idle() { return !mv; }, rush() { if (mv) done(); glow = null; }, way(m) { if (m === 'p') return [PUMP]; const q = road(st(), m); return [[q.x, q.y]]; },
    sync() { mv = hold = bad = glow = null; sw = 0; an = aim(api.s[0]); fill = api.s.slice(2); }, down(x, y) { if (mv) return; hold = at(x, y); if (hold) { hold.x = x; hold.y = y; } },
    move(x, y) { if (!hold) return; if (hold.disc) { if (!hold.on && Math.hypot(x - hold.x, y - hold.y) < 7) return; hold.on = true; glow = null; const t = Math.atan2(y - CY, x - CX); an = wrap(an + wrap(t - hold.t)); hold.t = t; } else if (hold.pump) sw = clamp((y - hold.y) / 40, 0, 1) * .5; },
    up(x, y) {
      const q = hold; hold = null; if (!q || mv) return; if (q.pump) { sw = 0; if (Math.hypot(x - q.x, y - q.y) < 90) pump(); return; }
      if (q.disc) { if (!q.on) return; let b = 0, d = 9; st().ports.forEach((_, i) => { const e = Math.abs(wrap(aim(i) - an)); if (e < d) { d = e; b = i; } }); if (b !== api.s[0]) act(b); return; }
      const p = at(x, y); if (p?.i !== q.i) return; glow = null; if (q.i === api.s[0]) return no(road(st(), q.i).x, road(st(), q.i).y, 'same'); act(q.i);
    },
    tick(dt) {
      let live = !!glow || !!hold?.on; if (mv) { live = true; mv.k = Math.min(1, mv.k + dt / mv.len); const e = mv.k * mv.k * (3 - 2 * mv.k); if (mv.m === 'p') sw = Math.sin(e * Math.PI) * .55; else an = mv.a + mv.by * e; if (mv.k >= 1) done(); }
      else { if (!hold?.on) { const d = wrap(aim(api.s[0]) - an); if (Math.abs(d) > .004) { an += d * Math.min(1, dt * 14); live = true; } } if (sw && !hold?.pump) { sw = Math.abs(sw) < .02 ? 0 : sw * (1 - Math.min(1, dt * 12)); live = true; } }
      api.s.slice(2).forEach((v, j) => { if (fill[j] !== v) { fill[j] += clamp(v - fill[j], -dt * 9, dt * 4); if (Math.abs(fill[j] - v) < .02) fill[j] = v; live = true; } }); if (bad) { bad.t -= dt * .9; live = true; if (bad.t <= 0) bad = null; } return live;
    },
    async play(m) { const W = t => new Promise(q => setTimeout(q, t)); glow = null; act(m); while (mv) await W(16); await W(200); }, glow(m) { glow = { m }; },
    draw(g, now) {
      const s = st(), night = api.night, o = { night }, S = api.s, p = S[0], [how, P, k] = s.ports[p], turning = mv && mv.m !== 'p' || hold?.on;
      // the pipes of the road that is open
      if (!turning) { const lo = Math.min(CX, ...P.map(PX)), hi = Math.max(CX, ...P.map(PX)); if (how === 'in') { pipe(g, CX, LOW, CX, 386, night); for (const j of P) pipe(g, PX(j), 296, PX(j), LOW, night); pipe(g, lo, LOW, hi, LOW, night); } else { const a = Math.min(PX(k), ...P.map(PX)), b = Math.max(PX(k), ...P.map(PX)); for (const j of P) pipe(g, PX(j), HIGH, PX(j), 202, night); pipe(g, PX(k), 136, PX(k), HIGH, night); pipe(g, a, HIGH, b, HIGH, night); } }
      s.need.forEach((n, j) => { const x = PX(j), set = S[1] > j; put(g, set ? 'latch1' : 'latch0', x, LY + 1, { ...o, shade: 3 }); if (!set && S[1] < j) { g.fillStyle = night ? 'rgba(6,8,24,.4)' : 'rgba(40,16,4,.36)'; rr(g, x - 52, LY - 34, 104, 68, 12); g.fill(); } if (S[1] === j) { g.strokeStyle = LIT; g.lineWidth = 3.4; rr(g, x - 56, LY - 38, 112, 77, 15); g.stroke(); } pips(g, x, 54, n, set ? n : 0, night, set); });
      s.caps.forEach((c, j) => { put(g, 'bag' + clamp(Math.round(fill[j] / c * 4), 0, 4), PX(j), BY - 4, { ...o, shade: 4 }); pips(g, PX(j), 300, c, Math.round(fill[j]), night); });
      s.ports.forEach((_, i) => small(g, s, i, night, i === p && !turning)); put(g, 'disc', CX, CY, { ...o, r: an, shade: 4 }); { const t = an + HOLE, x = CX + Math.cos(t) * 26, y = CY + Math.sin(t) * 26; g.fillStyle = night ? '#0a0d18' : '#241006'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.save(); g.translate(CX, CY); g.rotate(t); g.fillStyle = LIT; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(48, 0); g.lineTo(38, -7); g.lineTo(38, 7); g.closePath(); g.fill(); g.stroke(); g.restore(); }
      put(g, 'drain', DRAIN[0], DRAIN[1], { ...o, shade: 3 }); g.save(); g.translate(PUMP[0] + 24, PUMP[1] - 26); g.rotate(-sw); put(g, 'crank', -24, 26, { ...o, shade: 4 }); g.restore();
      // the breath on its way
      if (mv?.m === 'p') {
        const miss = how === 'out' && !(k === S[1] && P.reduce((z, j) => z + S[2 + j], 0) === s.need[k]), paths = P.filter(j => how === 'in' ? S[2 + j] < s.caps[j] : S[2 + j]).map(j => how === 'in' ? [[CX, 390], [CX, LOW], [PX(j), LOW], [PX(j), 270]] : miss ? [[PX(j), 230], [PX(j), HIGH], [409, HIGH], [409, DRAIN[1]], DRAIN] : [[PX(j), 230], [PX(j), HIGH], [PX(k), HIGH], [PX(k), LY]]);
        for (const Q of paths) { const L = Q.slice(1).map((q, i) => Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1])), all = L.reduce((a, b) => a + b, 0); for (let n = 0; n < 5; n++) { const t = mv.k * 1.35 - n * .08; if (t < 0 || t > 1) continue; let d = t * all, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const f = L[i] ? d / L[i] : 1, x = Q[i][0] + (Q[i + 1][0] - Q[i][0]) * f, y = Q[i][1] + (Q[i + 1][1] - Q[i][1]) * f; g.fillStyle = 'rgba(255,255,255,.9)'; g.strokeStyle = '#4d8b96'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 5.6 - n * .6, 0, 7); g.fill(); g.stroke(); } }
      }
      if (glow) { if (glow.m === 'p') ring(g, PUMP[0], PUMP[1], 74, 72, now, 20); else { const q = road(s, glow.m); ring(g, q.x, q.y, 102, 56, now, 14); } }
      if (bad) { spark(g, bad.x, bad.y, bad.t); for (const [x, y] of bad.more || []) spark(g, x, y, bad.t); }
    }
  };
}
export default { load, sounds: ['creak', 'dull', 'hit', 'wave'], color: { day: '#5d2f14', night: '#14162a' }, top: 0, bottom: H, scene, make };
