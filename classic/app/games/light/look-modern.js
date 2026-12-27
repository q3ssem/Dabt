// Beams of light. Two-sided mirrors turn until every crystal gets exactly its colour.
// The painted board: its motion lives here beside its drawing; what is right or possible is asked of the rules.
import { settle } from '../../engines/coast/1/motion.js'; import { load, sheetOf, ART_X, ART_W } from '../../engines/coast/1/base.js'; import { fit, dot, soft } from '../../engines/coast/1/mini.js';
import { W, H, DX, DY, trace, reach } from './rules.js'; import { HUE as HUES, DEEP, MAP, sheet } from './parts.js';
const C = 58, X = 12, Y = 148, NOTE = { 1: 0, 2: 2, 4: 4, 3: 1, 5: 3, 6: 5, 7: 6 }, MS = 17, BEAM = { ...HUES[0], 7: '#8d9aa3' }, files = n => [`art/bg${n ? '-n' : ''}.webp`, 'art/pieces.webp'];
/** the place of play on the stone: a shade that no line cuts */
const field = (g, n) => { g.beginPath(); g.roundRect(X - 7, Y - 7, W * C + 14, H * C + 14, 22); g.fillStyle = n ? 'rgba(4,14,34,.34)' : 'rgba(255,246,222,.34)'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = n ? 'rgba(150,180,220,.2)' : 'rgba(120,78,30,.26)'; g.stroke(); };
/** a stage's small picture in the list: its real layout, never a stock drawing */
function mini(g, S, n) { fit(g, 7, 9); g.lineWidth = .17; g.lineCap = 'round'; S.mir.forEach(([p], i) => { const x = p % 7 + .5, y = (p / 7 | 0) + .5, s = S.init[i] ? 1 : -1; g.strokeStyle = n ? '#9fc4c9' : '#7a6240'; g.beginPath(); g.moveTo(x - .32, y - .32 * s); g.lineTo(x + .32, y + .32 * s); g.stroke(); }); S.walls.forEach(p => dot(g, p, 7, .3, soft(n))); S.lamps.forEach(([p, k]) => dot(g, p, 7, .43, BEAM[k])); S.src.forEach(([p, , k]) => { g.fillStyle = BEAM[k]; g.fillRect(p % 7 + .1, (p / 7 | 0) + .1, .8, .8); }); }
export default {
  packKey: (S, n) => n ? 'n' : 'd', warm(n) { for (const f of files(n)) load(f).catch(() => {}); },
  async pack(S, n) { const [bg, pieces] = await Promise.all(files(n).map(load)), c = sheetOf(bg.width, bg.height), g = c.getContext('2d'), q = bg.width / ART_W, set = sheet(sheetOf(1, 1), +n, pieces); g.drawImage(bg, 0, 0); g.setTransform(q, 0, 0, q, -ART_X * q, 0); field(g, n); return { bg: c, sheet: set, dim: set, map: MAP }; },
  mini,
  create(b, st, api) {
    const N = api.night, HUE = HUES[+N]; let on, log, t, glow = null, old, was = [], far, near, at = 0, turn = {}, lit = new Map(); const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, ang = st.mir.map(() => 0);
    const calc = () => { t = trace(st, on); far = reach(st, on); near = 999; for (let e = 0; e < far.length; e++) if (t.seg[e] && (!old || !old[e]) && far[e] < near) near = far[e]; };
    const start = () => { on = st.init.slice(); log = []; old = null; was = []; turn = {}; glow = null; at = performance.now(); on.forEach((v, i) => ang[i] = v); calc(); lit = new Map(st.lamps.filter(([p, c]) => t.hit[p] === c).map(([p]) => [p, 0])); };
    /** light that runs off the table from here, with nothing on its way: it is drawn faint, so that the eye keeps to what matters */
    const stands = new Set([...st.mir.map(m => m[0]), ...st.lamps.map(l => l[0]), ...st.walls, ...st.src.map(s => s[0])]), idle = Array.from({ length: W * H * 4 }, (_, e) => { let x = (e >> 2) % W, y = (e >> 2) / W | 0; for (;;) { x += DX[e & 3]; y += DY[e & 3]; if (x < 0 || y < 0 || x >= W || y >= H) return true; if (stands.has(y * W + x)) return false; } });
    start();
    const face = (i, now) => { const m = turn[i]; return m ? m.from + (ang[i] - m.from) * settle((now - m.t) / 1000, 2.9, .36) : ang[i]; };
    // when the light reaches this place, in ms after the last turn
    const when = p => { let n = 999; for (let d = 0; d < 4; d++) { const u = p % W - DX[d], v = (p / W | 0) - DY[d]; if (u < 0 || v < 0 || u >= W || v >= H) continue; const e = (v * W + u) * 4 + d; if (t.seg[e] && far[e] < n) n = far[e]; } return n > 900 ? 0 : 70 + Math.max(0, n + 1 - near) * MS; };
    function flip(i, quiet, back) {
      const now = performance.now(); turn[i] = { from: face(i, now), t: now }; ang[i] += back ? -1 : 1; on[i] ^= 1; old = t.seg; was = t.hit; at = now; calc(); b.wake();
      const kept = lit; lit = new Map(); for (const [p, c] of st.lamps) if (t.hit[p] === c) { const w = kept.has(p) ? 0 : when(p); lit.set(p, kept.has(p) ? kept.get(p) : now + w); if (!kept.has(p)) setTimeout(() => { if (lit.has(p)) { api.snd.chime(NOTE[c]); b.burst(cx(p), cy(p), 12, { v: 95, r: 3, life: .7, star: 1, col: [HUE[c], '#fff'] }); b.wave(cx(p), cy(p), 16, 44, { col: HUE[c] }); } }, api.calm ? 0 : w); }
      if (!quiet) { api.snd.glass(); api.snd.air(900, 1500, .1, 0, .08, 3); api.buzz(6); api.moves(log.length); } if (t.won) api.win(api.calm ? 420 : Math.max(620, ...st.lamps.map(([p]) => when(p) + 420)));
    }
    return {
      idle: true, par: st.sol.filter((v, i) => v !== st.init[i]).length, moves: () => log.length, reset: start, state: () => ({ on, log }),
      load(s) { on = s.on; log = s.log; on.forEach((v, i) => ang[i] = v); old = null; calc(); lit = new Map(st.lamps.filter(([p, c]) => t.hit[p] === c).map(([p]) => [p, 0])); },
      teach: () => { const i = on.findIndex((v, i) => v !== st.sol[i]); return [[cx(st.mir[i][0]), cy(st.mir[i][0])]]; }, 
      down(x, y) { const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); if (c < 0 || r < 0 || c >= W || r >= H) return; const i = st.mir.findIndex(m => m[0] === r * W + c); if (i < 0 || api.busy()) return; log.push(i); glow = null; flip(i); },
      undo() { if (log.length) flip(log.pop(), false, true); },
      hint() { const i = on.findIndex((v, i) => v !== st.sol[i]); if (i < 0) return; glow = { p: st.mir[i][0], t: performance.now() }; api.say(api.word('turnThis')); b.wake(); },
      solution: () => st.sol.flatMap((v, i) => v !== st.init[i] ? [() => { log.push(i); flip(i); }] : []), pace: 420,
      draw(g, now) {
        const e = api.calm ? 1e6 : now - at; let live = e < 1400;
        st.mir.forEach(([p, half]) => b.put(half ? 'half' : 'seat', cx(p), cy(p)));
        // two lights on one line are seen as the colour they make together. Light that has just been cut off fades; new light runs out from the mirror that let it through
        const rays = [], laid = new Set(), ray = (p, d, c0, part, a) => { const x = p % W + DX[d], y = (p / W | 0) + DY[d], out = x < 0 || y < 0 || x >= W || y >= H, q = y * W + x, stop = !out && (st.walls.includes(q) || st.src.some(s => s[0] === q)), l = (out ? .5 : stop ? .66 : 1) * part * C, c = c0 | (out ? 0 : t.seg[q * 4 + (d ^ 2)]), one = Math.min(p, q) * 4 + (d & 1); if (!out && part === 1 && a === 1) { if (laid.has(one)) return; laid.add(one); } rays.push([cx(p), cy(p), cx(p) + DX[d] * l, cy(p) + DY[d] * l, c, idle[p * 4 + d] ? a * .26 : a, far[p * 4 + d]]); };
        for (let s = 0; s < W * H * 4; s++) { const c = t.seg[s], o = old?.[s] || 0; if (c && c === o) ray(s >> 2, s & 3, c, 1, 1); else { if (o && e < 170) ray(s >> 2, s & 3, o, 1, 1 - e / 170); if (c) { const k = old ? (e - 70 - (far[s] - near) * MS) / MS : 1; if (k > 0) ray(s >> 2, s & 3, c, Math.min(1, k), 1); } } }
        // every beam is laid in the same order, so that a crossing stays clean: glow, edge, body, core
        const lay = (w, a, col) => { g.lineWidth = w; for (const r of rays) { g.globalAlpha = a * r[5]; g.strokeStyle = typeof col === 'string' ? col : col[r[4]]; g.beginPath(); g.moveTo(r[0], r[1]); g.lineTo(r[2], r[3]); g.stroke(); } };
        g.lineCap = 'butt'; if (N) { g.globalCompositeOperation = 'lighter'; lay(13, .1, HUE); lay(6, .3, HUE); lay(3, .9, HUE); g.globalCompositeOperation = 'source-over'; lay(1, .7, '#fff'); } else { lay(12, .13, BEAM); lay(5.2, .8, DEEP); lay(3.6, 1, HUE); lay(1.1, .6, '#fff'); }
        if (!api.calm) { g.lineWidth = 2; g.strokeStyle = '#fff'; g.setLineDash([9, 165]); for (const r of rays) { if (r[5] < 1) continue; g.globalAlpha = .75; g.lineDashOffset = r[6] * C - now * .06; g.beginPath(); g.moveTo(r[0], r[1]); g.lineTo(r[2], r[3]); g.stroke(); } g.setLineDash([]); g.lineDashOffset = 0; } g.globalAlpha = 1;
        st.walls.forEach(p => b.put('w', cx(p), cy(p))); st.src.forEach(([p, d, c]) => b.put('s' + c, cx(p), cy(p), { r: d * Math.PI / 2 }));
        st.lamps.forEach(([p, c]) => {
          const ok = lit.has(p) && now >= lit.get(p), q = ok ? (now - lit.get(p)) / 1000 : 0, pop = ok && lit.get(p) ? 1 + .2 * Math.max(0, 1 - q * 2.4) * Math.cos(q * 15) : 1, x = cx(p), y = cy(p);
          if (ok) { const z = 34 * pop + Math.sin(now / 520 + p) * 1.6, r = g.createRadialGradient(x, y, 14, x, y, z); r.addColorStop(0, BEAM[c] + (N ? 'b0' : '80')); r.addColorStop(1, BEAM[c] + '00'); g.fillStyle = r; g.beginPath(); g.arc(x, y, z, 0, 7); g.fill(); }
          b.put(`l${c}${ok ? 1 : 0}`, x, y, { s: pop }); if (ok) return;
          // small lights under a crystal: which colours it needs, which have come, and any that should not be there
          const got = e > when(p) ? t.hit[p] : was[p] || 0, extra = got & ~c, need = [1, 2, 4].filter(k => c & k), L = need.length > 1 || extra ? [...need, ...[1, 2, 4].filter(k => extra & k)] : [];
          L.forEach((k, i) => { const u = x + (i - (L.length - 1) / 2) * 11, v = y + 21, bad = extra & k; g.fillStyle = N ? '#0b1b27' : '#fffdf7'; g.beginPath(); g.arc(u, v, 5.4, 0, 7); g.fill(); g.fillStyle = g.strokeStyle = HUE[k]; g.beginPath(); g.arc(u, v, got & k ? 4 : 3.2, 0, 7); g.lineWidth = 1.8; got & k ? g.fill() : g.stroke(); if (bad) { g.strokeStyle = N ? '#0b1b27' : '#3a1c10'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(u - 5, v + 5); g.lineTo(u + 5, v - 5); g.stroke(); } });
        });
        st.mir.forEach(([p, half], i) => { const q = turn[i] ? (now - turn[i].t) / 1000 : 9; b.put(half ? 'cut' : 'mir', cx(p), cy(p), { r: (api.calm ? ang[i] : face(i, now)) * Math.PI / 2, s: q < .3 && !api.calm ? 1 + .1 * Math.sin(q / .3 * Math.PI) : 1 }); });
        if (glow) { if (api.pulse(g, cx(glow.p), cy(glow.p), 27, now - glow.t)) live = true; else glow = null; }
        return live;
      }
    };
  }
};
