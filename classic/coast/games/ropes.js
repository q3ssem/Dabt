// Tie each pair of bollards. No rope crosses another and no plank stays bare.
const HUE = [['#d8432f', '#8a2015', '#ff9a83'], ['#2f6fc4', '#173c74', '#8fc0ff'], ['#f0b429', '#94650a', '#ffe79a'], ['#2f9b62', '#145233', '#93e0b0'], ['#8b4fc0', '#4b2470', '#d2a6f5'], ['#f07f2c', '#8f420c', '#ffc596'], ['#e86aa4', '#8d2f5b', '#ffc4de'], ['#27b0b8', '#0d5b61', '#a5f0ee'], ['#f4ecd8', '#8a7a5c', '#ffffff']];
// a shape for every colour, so the pairs read without relying on hue
const MARK = [g => g.arc(0, 0, 4.6, 0, 7), g => g.rect(-4.3, -4.3, 8.6, 8.6), g => { g.moveTo(0, -5.6); g.lineTo(5.4, 4.2); g.lineTo(-5.4, 4.2); }, g => { g.moveTo(0, -6.2); g.lineTo(5, 0); g.lineTo(0, 6.2); g.lineTo(-5, 0); }, g => { g.rect(-1.9, -5.8, 3.8, 11.6); g.rect(-5.8, -1.9, 11.6, 3.8); }, g => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.7 : 6.4, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }, g => { g.rect(-5.4, -4.6, 10.8, 3.2); g.rect(-5.4, 1.4, 10.8, 3.2); }, g => { g.arc(0, 0, 5.6, .6, 5.7); g.arc(2.4, 0, 3.7, 5.3, 1, true); }, g => { g.rect(-4.6, -5.4, 3.2, 10.8); g.rect(1.4, -5.4, 3.2, 10.8); }];
export const complete = (st, path) => { const n = path.reduce((a, p) => a + (p?.length || 0), 0); return n === st.w * st.h && st.ends.every(([a, z], i) => { const p = path[i]; return p.length > 1 && (p[0] === a && p.at(-1) === z || p[0] === z && p.at(-1) === a); }); };
export default {
  id: 'ropes', name: 'حبال المرسى', top: 'light', low: 'light',
  brief: 'اربط كل لونين بحبل، وغطِّ كل الألواح بلا تقاطع',
  help: ['اسحب من أي مربط إلى المربط الذي يشبهه.', 'الحبال لا تتقاطع. إذا مررت فوق حبل انقطع من ذلك الموضع.', 'تكتمل المرحلة حين يمر حبل فوق كل خانة. لكل مرحلة حل واحد.'],
  create(b, st, api) {
    const W = st.w, H = st.h, C = W > 7 ? 51 : 57, X = (430 - W * C) / 2, Y = 118 + (588 - H * C) / 2, N = W * H, K = st.ends.length; let path, log, hold, finger, ghost;
    const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, endOf = p => st.ends.findIndex(e => e.includes(p)), at = (x, y) => { const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c; };
    const start = () => { path = Array.from({ length: K }, () => []); log = []; hold = finger = ghost = null; }; start();
    const tied = i => path[i].length > 1 && st.ends[i].includes(path[i][0]) && st.ends[i].includes(path[i].at(-1)), owner = p => path.findIndex(q => q.includes(p)), copy = () => path.map(q => q.slice());
    function add(p) {
      const q = path[hold.i], l = q.at(-1); if (p === l) return true; if (Math.abs(p % W - l % W) + Math.abs((p / W | 0) - (l / W | 0)) !== 1) return false;
      const back = q.indexOf(p); if (back >= 0) { q.length = back + 1; api.snd.rope(back); return true; }
      if (tied(hold.i)) return false; const e = endOf(p); if (e >= 0 && e !== hold.i) return false; const o = owner(p); if (o >= 0) { const r = path[o], k = r.indexOf(p); path[o] = r.slice(0, k); if (path[o].length < 2) path[o] = []; }
      q.push(p); api.snd.rope(q.length); if (tied(hold.i)) api.snd.knot(); return true;
    }
    function done() { const free = N - path.reduce((a, q) => a + q.length, 0); api.moves(log.length); if (complete(st, path)) api.win(350); else if (path.every((_, i) => tied(i)) && free) api.say(`كل المرابط موصولة، وبقيت ${free} خانات بلا حبل`); }
    return {
      par: N, unit: 'خانة', count: () => path.reduce((a, q) => a + q.length, 0), scored: false, moves: () => log.length, reset: start, state: () => ({ path, log }), load(s) { path = s.path; log = s.log; },
      down(x, y) { if (api.busy()) return; const p = at(x, y); if (p < 0) return; const e = endOf(p), o = owner(p); if (e < 0 && o < 0) return; const old = copy(), i = e >= 0 ? e : o; if (e >= 0) path[i] = [p]; else path[i].length = path[i].indexOf(p) + 1; hold = { i, old }; finger = [x, y]; ghost = null; api.snd.rope(0); },
      move(x, y) { if (!hold) return; finger = [x, y]; const p = at(x, y); if (p < 0) return; for (let n = 0; n < 12; n++) { const l = path[hold.i].at(-1); if (l === p) break; const u = p % W - l % W, v = (p / W | 0) - (l / W | 0), a = l + Math.sign(u), c = l + Math.sign(v) * W; if (!(Math.abs(u) >= Math.abs(v) ? (u && add(a)) || (v && add(c)) : (v && add(c)) || (u && add(a)))) break; } },
      up() { if (!hold) return; const { i, old } = hold; if (path[i].length < 2) path[i] = []; hold = finger = null; if (JSON.stringify(old) !== JSON.stringify(path)) log.push(old); done(); },
      undo() { if (log.length) { path = log.pop(); api.moves(log.length); } },
      hint() { const same = (a, c) => a.length === c.length && (a.every((v, i) => v === c[i]) || a.every((v, i) => v === c[c.length - 1 - i])); let i = st.sol.findIndex((s, i) => path[i].length && !same(path[i], s)); if (i < 0) i = st.sol.findIndex((s, i) => !same(path[i], s)); ghost = { i, t: performance.now() }; api.say('هذا مسار الحبل المضيء'); b.wake(); },
      solution: () => st.sol.map((s, i) => () => { log.push(copy()); path[i] = s.slice(); api.snd.knot(); done(); b.wake(); }), pace: 420,
      draw(g, now) {
        let live = false; g.lineCap = g.lineJoin = 'round';
        // brass studs mark the cells on the deck itself
        for (let r = 0; r <= H; r++) for (let c = 0; c <= W; c++) { const x = X + c * C, y = Y + r * C; g.fillStyle = 'rgba(50,26,12,.55)'; g.beginPath(); g.arc(x + .8, y + 1.2, 3.1, 0, 7); g.fill(); g.fillStyle = api.night ? '#a98b57' : '#e7c37c'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
        const w = C * .3, line = (pts, dx = 0, dy = 0) => { g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (let i = 1; i < pts.length - 1; i++) g.arcTo(pts[i][0] + dx, pts[i][1] + dy, pts[i + 1][0] + dx, pts[i + 1][1] + dy, C * .42); const z = pts.at(-1); g.lineTo(z[0] + dx, z[1] + dy); g.stroke(); };
        path.forEach((q, i) => {
          if (!q.length) return; const pts = q.map(p => [cx(p), cy(p)]); if (hold?.i === i && !tied(i)) { const [x, y] = pts.at(-1), u = finger[0] - x, v = finger[1] - y, l = Math.min(C * .45, Math.hypot(u, v)) / (Math.hypot(u, v) || 1); pts.push([x + u * l, y + v * l]); } if (pts.length < 2) return;
          const [a, d, h] = HUE[i]; g.strokeStyle = 'rgba(40,18,8,.42)'; g.lineWidth = w + 3; line(pts, 3, 4.5); g.strokeStyle = d; g.lineWidth = w + 2.4; line(pts); g.strokeStyle = a; g.lineWidth = w - 1; line(pts);
          g.lineCap = 'butt'; g.setLineDash([2.6, 6.4]); g.strokeStyle = d; g.globalAlpha = .62; g.lineWidth = w - 1; line(pts, .6, .6); g.setLineDash([4, 5]); g.lineDashOffset = 3; g.strokeStyle = h; g.globalAlpha = .75; g.lineWidth = w * .26; line(pts, -w * .16, -w * .18); g.setLineDash([]); g.lineDashOffset = 0; g.globalAlpha = 1; g.lineCap = 'round';
        });
        st.ends.forEach((e, i) => e.forEach(p => { b.put('b' + i, cx(p), cy(p), { s: C / 56, lit: 1 }); g.save(); g.translate(cx(p), cy(p)); g.scale(C / 56, C / 56); g.beginPath(); MARK[i](g); g.closePath(); g.fillStyle = i === 8 ? 'rgba(60,40,24,.85)' : 'rgba(255,250,236,.93)'; g.strokeStyle = 'rgba(30,14,8,.45)'; g.lineWidth = 1.6; g.stroke(); g.fill(); g.restore(); if (tied(i)) { g.strokeStyle = HUE[i][2]; g.lineWidth = 2.6; g.beginPath(); g.arc(cx(p), cy(p), C * .35, 0, 7); g.stroke(); } }));
        if (ghost) { const k = now - ghost.t; if (k > 3200) ghost = null; else { live = true; g.globalAlpha = Math.min(1, (3200 - k) / 500); g.setLineDash([9, 9]); g.lineDashOffset = -k / 22; for (const [s, l] of [['rgba(30,14,6,.7)', 8], [HUE[ghost.i][2], 5]]) { g.strokeStyle = s; g.lineWidth = l; line(st.sol[ghost.i].map(p => [cx(p), cy(p)])); } g.setLineDash([]); g.lineDashOffset = 0; g.globalAlpha = 1; } }
        return live;
      }
    };
  }
};
