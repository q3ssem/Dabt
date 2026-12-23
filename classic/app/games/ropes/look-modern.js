// Tie each pair of bollards. No rope crosses another and no plank stays bare.
// The painted board: its motion lives here beside its drawing; what is right or possible is asked of the rules.
import { ring } from '../../engines/coast/1/motion.js'; import { scenery } from '../../engines/coast/1/scenery.js'; import { fit, dot, soft } from '../../engines/coast/1/mini.js';
import { complete } from './rules.js'; import { PARTS } from './parts.js';
const HUE = [['#d8432f', '#8a2015', '#ff9a83'], ['#2f6fc4', '#173c74', '#8fc0ff'], ['#f0b429', '#94650a', '#ffe79a'], ['#2f9b62', '#145233', '#93e0b0'], ['#8b4fc0', '#4b2470', '#d2a6f5'], ['#f07f2c', '#8f420c', '#ffc596'], ['#e86aa4', '#8d2f5b', '#ffc4de'], ['#27b0b8', '#0d5b61', '#a5f0ee'], ['#f4ecd8', '#8a7a5c', '#ffffff']];
// a shape for every colour, so the pairs read without relying on hue
const MARK = [g => g.arc(0, 0, 4.6, 0, 7), g => g.rect(-4.3, -4.3, 8.6, 8.6), g => { g.moveTo(0, -5.6); g.lineTo(5.4, 4.2); g.lineTo(-5.4, 4.2); }, g => { g.moveTo(0, -6.2); g.lineTo(5, 0); g.lineTo(0, 6.2); g.lineTo(-5, 0); }, g => { g.rect(-1.9, -5.8, 3.8, 11.6); g.rect(-5.8, -1.9, 11.6, 3.8); }, g => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.7 : 6.4, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }, g => { g.rect(-5.4, -4.6, 10.8, 3.2); g.rect(-5.4, 1.4, 10.8, 3.2); }, g => { g.arc(0, 0, 5.6, .6, 5.7); g.arc(2.4, 0, 3.7, 5.3, 1, true); }, g => { g.rect(-4.6, -5.4, 3.2, 10.8); g.rect(1.4, -5.4, 3.2, 10.8); }];
const ROPE = ['#d8432f', '#2f6fc4', '#e0a520', '#2f9b62', '#8b4fc0', '#f07f2c', '#e86aa4', '#27b0b8', '#a8977a'];
/** a stage's small picture in the list: its real layout, never a stock drawing */
function mini(g, S, n) { fit(g, S.w, S.h); for (let p = 0; p < S.w * S.h; p++) dot(g, p, S.w, .09, soft(n)); S.ends.forEach((e, i) => e.forEach(p => dot(g, p, S.w, .42, ROPE[i]))); }
/** where the lanterns stand at night, how far they reach, and the sky's own colour from top to bottom */
const DUSK = { at: [[36, 752], [394, 752]], r: 380, sky: ['#3d578f', '#6d74a0', '#6f7399'] };
export default {
  low: 'dark', scored: false,
  packKey: (S, n) => n ? 'n' : 'd',
  ...scenery({ parts: PARTS, dusk: DUSK, sea: true }),
  mini,
  create(b, st, api) {
    const W = st.w, H = st.h, C = W > 7 ? 51 : 57, X = (430 - W * C) / 2, Y = 118 + (588 - H * C) / 2, N = W * H, K = st.ends.length; let path, log, hold, finger, ghost, laid, tip, pluck, scraps, last = 0;
    const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, endOf = p => st.ends.findIndex(e => e.includes(p)), at = (x, y) => { const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c; };
    const settleAll = () => { laid = path.map(q => Math.max(0, q.length - 1)); pluck = Array(K).fill(0); scraps = []; tip = [0, 0]; };
    const start = () => { path = Array.from({ length: K }, () => []); log = []; hold = finger = ghost = null; settleAll(); }; start();
    const tied = i => path[i].length > 1 && st.ends[i].includes(path[i][0]) && st.ends[i].includes(path[i].at(-1)), owner = p => path.findIndex(q => q.includes(p)), copy = () => path.map(q => q.slice());
    // a rope that is cut or let go slips off the deck instead of vanishing
    const drop = (i, cells) => { if (cells.length > 1 && !api.calm) scraps.push({ i, pts: cells.map(p => [cx(p), cy(p)]), t: performance.now() }); };
    const moor = i => { pluck[i] = performance.now(); api.snd.knot(); api.buzz(10); for (const p of st.ends[i]) b.burst(cx(p), cy(p), 7, { v: 70, r: 2.2, life: .5, col: [HUE[i][2], '#fff3d0'] }); };
    // the other ropes give way where this one lies over them, and come back when it is drawn back
    function weave() { const over = new Set(path[hold.i]); hold.old.forEach((full, o) => { if (o === hold.i) return; const k = full.findIndex(c => over.has(c)), z = k < 0 ? full.slice() : k < 2 ? [] : full.slice(0, k), r = path[o]; if (z.length === r.length) return; if (z.length < r.length) { drop(o, r.slice(Math.max(0, z.length - 1))); api.snd.strain(); } path[o] = z; }); }
    function add(p) {
      const q = path[hold.i], l = q.at(-1); if (p === l) return true; if (Math.abs(p % W - l % W) + Math.abs((p / W | 0) - (l / W | 0)) !== 1) return false;
      const back = q.indexOf(p); if (back >= 0) { q.length = back + 1; api.snd.rope(back); weave(); return true; }
      if (tied(hold.i)) return false; const e = endOf(p); if (e >= 0 && e !== hold.i) return false;
      q.push(p); api.snd.rope(q.length); weave(); if (tied(hold.i)) moor(hold.i); return true;
    }
    function done() { const free = N - path.reduce((a, q) => a + q.length, 0); api.moves(log.length); if (complete(st, path)) { path.forEach((_, i) => pluck[i] = performance.now() + 60 * i); api.win(700); } else if (path.every((_, i) => tied(i)) && free) api.say(api.word('bare', free)); }
    return {
      idle: true, par: N, count: () => path.reduce((a, q) => a + q.length, 0), scored: false, moves: () => log.length, reset: start, state: () => ({ path, log }), load(s) { path = s.path; log = s.log; settleAll(); },
      teach: () => { let i = 0; st.sol.forEach((s, j) => { if (s.length < st.sol[i].length) i = j; }); return st.sol[i].map(p => [cx(p), cy(p)]); }, 
      down(x, y) { if (api.busy()) return; const p = at(x, y); if (p < 0) return; const e = endOf(p), o = owner(p); if (e < 0 && o < 0) return; const old = copy(), i = e >= 0 ? e : o; if (e >= 0) { drop(i, path[i]); path[i] = [p]; } else { drop(i, path[i].slice(path[i].indexOf(p))); path[i].length = path[i].indexOf(p) + 1; } laid[i] = path[i].length - 1; hold = { i, old }; finger = [x, y]; tip = [0, 0]; ghost = null; api.snd.rope(0); api.buzz(5); },
      move(x, y) { if (!hold) return; finger = [x, y]; const p = at(x, y); if (p < 0) return; for (let n = 0; n < 12; n++) { const l = path[hold.i].at(-1); if (l === p) break; const u = p % W - l % W, v = (p / W | 0) - (l / W | 0), a = l + Math.sign(u), c = l + Math.sign(v) * W; if (!(Math.abs(u) >= Math.abs(v) ? (u && add(a)) || (v && add(c)) : (v && add(c)) || (u && add(a)))) break; } },
      up() { if (!hold) return; const { i, old } = hold; if (path[i].length < 2) path[i] = []; hold = finger = null; if (JSON.stringify(old) !== JSON.stringify(path)) log.push(old); done(); },
      undo() { if (log.length) { path = log.pop(); laid = path.map((q, i) => Math.min(laid[i], Math.max(0, q.length - 1))); api.snd.strain(); api.moves(log.length); } },
      hint() { const same = (a, c) => a.length === c.length && (a.every((v, i) => v === c[i]) || a.every((v, i) => v === c[c.length - 1 - i])); let i = st.sol.findIndex((s, i) => path[i].length && !same(path[i], s)); if (i < 0) i = st.sol.findIndex((s, i) => !same(path[i], s)); ghost = { i, t: performance.now() }; api.say(api.word('path')); b.wake(); },
      solution: () => st.sol.map((s, i) => () => { log.push(copy()); path[i] = s.slice(); laid[i] = 0; moor(i); done(); b.wake(); }), pace: 420,
      draw(g, now) {
        const dt = Math.min(.05, (now - last) / 1000); last = now; let live = false; g.lineCap = g.lineJoin = 'round';
        // brass studs mark the cells on the deck itself
        for (let r = 0; r <= H; r++) for (let c = 0; c <= W; c++) { const x = X + c * C, y = Y + r * C; g.fillStyle = 'rgba(50,26,12,.55)'; g.beginPath(); g.arc(x + .8, y + 1.2, 3.1, 0, 7); g.fill(); g.fillStyle = api.night ? '#b8965c' : '#e7c37c'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
        const w = C * .3, line = (pts, dx = 0, dy = 0) => { g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (let i = 1; i < pts.length - 1; i++) g.arcTo(pts[i][0] + dx, pts[i][1] + dy, pts[i + 1][0] + dx, pts[i + 1][1] + dy, C * .42); const z = pts.at(-1); g.lineTo(z[0] + dx, z[1] + dy); g.stroke(); };
        const rope = (i, pts, a0 = 1, lift = 0) => {
          const [a, d, h] = HUE[i]; g.globalAlpha = a0; g.strokeStyle = `rgba(40,18,8,${.42 - lift * .02})`; g.lineWidth = w + 3; line(pts, 3 + lift, 4.5 + lift); g.strokeStyle = d; g.lineWidth = w + 2.4; line(pts); g.strokeStyle = a; g.lineWidth = w - 1; line(pts);
          g.lineCap = 'butt'; g.setLineDash([2.6, 6.4]); g.strokeStyle = d; g.globalAlpha = .62 * a0; g.lineWidth = w - 1; line(pts, .6, .6); g.setLineDash([4, 5]); g.lineDashOffset = 3; g.strokeStyle = h; g.globalAlpha = .75 * a0; g.lineWidth = w * .26; line(pts, -w * .16, -w * .18); g.setLineDash([]); g.lineDashOffset = 0; g.globalAlpha = 1; g.lineCap = 'round';
        };
        scraps = scraps.filter(o => now - o.t < 300); for (const o of scraps) { live = true; const k = (now - o.t) / 300; rope(o.i, o.pts.map(([x, y]) => [x, y + k * k * 9]), 1 - k); }
        path.forEach((q, i) => {
          if (!q.length) { laid[i] = 0; return; } const full = q.length - 1, held = hold?.i === i; if (api.calm || laid[i] > full) laid[i] = full; else if (laid[i] < full) { laid[i] = Math.min(full, laid[i] + dt * (16 + (full - laid[i]) * 14)); live = true; }
          const n = Math.floor(laid[i]), f = laid[i] - n; let pts = q.slice(0, n + 1).map(p => [cx(p), cy(p)]); if (f > .01) { const [x, y] = pts[n]; pts.push([x + (cx(q[n + 1]) - x) * f, y + (cy(q[n + 1]) - y) * f]); }
          // the free end leans after the finger with a little weight
          else if (held && !tied(i)) { const [x, y] = pts.at(-1), u = finger[0] - x, v = finger[1] - y, m = Math.hypot(u, v) || 1, l = Math.min(C * .46, m) / m, e = api.calm ? 1 : 1 - Math.exp(-dt * 26); tip[0] += (u * l - tip[0]) * e; tip[1] += (v * l - tip[1]) * e; if (Math.hypot(u * l - tip[0], v * l - tip[1]) > .3) live = true; pts.push([x + tip[0], y + tip[1]]); }
          if (held && f > .01) tip = [0, 0]; if (pts.length < 2) return;
          // once tied it is pulled taut and hums like a string
          const e = (now - pluck[i]) / 1000, a = pluck[i] && !api.calm ? ring(e, 7, .075) * 4.2 : 0; if (pluck[i] && e < 0) live = true; if (a || (pluck[i] && e >= 0 && e < .1)) { live = true; const m = pts.length - 1; pts = pts.map(([x, y], j) => { if (!j || j === m) return [x, y]; const u = pts[j + 1][0] - pts[j - 1][0], v = pts[j + 1][1] - pts[j - 1][1], l = Math.hypot(u, v) || 1, s = Math.sin(j / m * Math.PI) * a; return [x - v / l * s, y + u / l * s]; }); if (m === 1) { const [p0, p1] = pts, u = p1[0] - p0[0], v = p1[1] - p0[1], l = Math.hypot(u, v) || 1; pts = [p0, [(p0[0] + p1[0]) / 2 - v / l * a * .5, (p0[1] + p1[1]) / 2 + u / l * a * .5], p1]; } }
          rope(i, pts, 1, held ? 2.5 : 0);
        });
        st.ends.forEach((e, i) => { const on = tied(i) && laid[i] >= path[i].length - 1, t = (now - pluck[i]) / 1000, k = on && pluck[i] && !api.calm ? 1 + ring(t, 3.4, .22) * .13 : 1; e.forEach(p => { const x = cx(p), y = cy(p), s = C / 56 * k * (hold?.i === i && path[i][0] === p ? 1.07 : 1); if (on) { const r = g.createRadialGradient(x, y, C * .28, x, y, C * .56); r.addColorStop(0, HUE[i][2] + (api.night ? 'aa' : '88')); r.addColorStop(1, HUE[i][2] + '00'); g.fillStyle = r; g.beginPath(); g.arc(x, y, C * .56, 0, 7); g.fill(); } b.put('b' + i, x, y, { s, lit: 1 }); g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); MARK[i](g); g.closePath(); g.fillStyle = i === 8 ? 'rgba(60,40,24,.85)' : 'rgba(255,250,236,.93)'; g.strokeStyle = 'rgba(30,14,8,.45)'; g.lineWidth = 1.6; g.stroke(); g.fill(); g.restore(); if (on) { g.strokeStyle = HUE[i][2]; g.lineWidth = 2.6; g.beginPath(); g.arc(x, y, C * .35 * k, 0, 7); g.stroke(); } }); });
        if (ghost) { const k = now - ghost.t; if (k > 3200) ghost = null; else { live = true; g.globalAlpha = Math.min(1, (3200 - k) / 500); g.setLineDash([9, 9]); g.lineDashOffset = -k / 22; for (const [s, l] of [['rgba(30,14,6,.7)', 8], [HUE[ghost.i][2], 5]]) { g.strokeStyle = s; g.lineWidth = l; line(st.sol[ghost.i].map(p => [cx(p), cy(p)])); } g.setLineDash([]); g.lineDashOffset = 0; g.globalAlpha = 1; } }
        return live;
      }
    };
  }
};
