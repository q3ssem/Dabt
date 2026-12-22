// Sliding tile wall. Whole rows and columns wrap around; rebuild the small pattern above.
const W = 5, H = 6, C = 72, X = 35, Y = 238;
export function shift(m, col, i, k) { const o = m.slice(); if (col) for (let y = 0; y < H; y++) o[(y + k + H) % H * W + i] = m[y * W + i]; else for (let x = 0; x < W; x++) o[i * W + (x + k + W) % W] = m[i * W + x]; return o; }
export default {
  id: 'zellige', name: 'زليج الجدار', top: 'dark', low: 'light',
  brief: 'اسحب الصفوف والأعمدة حتى يطابق الجدار النقش الصغير',
  help: ['اسحب أي صف يمينًا أو يسارًا، وأي عمود أعلى أو أسفل. ما يخرج من طرف يعود من الطرف الآخر.', 'المطلوب هو النقش الصغير في أعلى القوس. المسه ليكبر.', 'السحبة الواحدة مهما طالت تُحسب نقلة واحدة.'],
  create(b, st, api) {
    let big = false, m, log, drag, snap, glow, last; const goal = [...st.goal].map(Number), start = () => { m = [...st.start].map(Number); log = []; drag = snap = glow = null; }; start(); const sol = st.sol.map(([c, i, k]) => [c, i, k > (c ? H : W) / 2 ? k - (c ? H : W) : k]);
    const won = () => m.every((v, i) => v === goal[i]);
    function go(col, i, k, from) { const n = col ? H : W; k = ((k % n) + n) % n; if (k > n / 2) k -= n; if (k) { m = shift(m, col, i, k); log.push([col ? 1 : 0, i, k]); api.snd.slab(); } snap = { col, i, off: from - k * C, t: performance.now() }; api.moves(log.length); if (won()) api.win(380); b.wake(); }
    return {
      par: st.par, moves: () => log.length, reset: start, state: () => ({ m, log }), load(s) { m = s.m; log = s.log; },
      down(x, y) { if (big) { big = false; return; } if (x > 158 && x < 272 && y > 88 && y < 230) { big = true; api.snd.shutter(); return; } if (api.busy() || won()) return; const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); if (c < 0 || r < 0 || c >= W || r >= H) return; drag = { x, y, c, r, off: 0 }; snap = glow = null; last = 0; },
      move(x, y) { if (!drag) return; const u = x - drag.x, v = y - drag.y; if (drag.col === undefined) { if (Math.max(Math.abs(u), Math.abs(v)) < 9) return; drag.col = Math.abs(v) > Math.abs(u); } drag.off = drag.col ? v : u; const s = Math.round(drag.off / C); if (s !== last) { last = s; api.snd.stone(); } },
      up() { if (drag && drag.col !== undefined) go(drag.col, drag.col ? drag.c : drag.r, Math.round(drag.off / C), drag.off); drag = null; },
      undo() { if (log.length) { const [c, i, k] = log.pop(); m = shift(m, c, i, -k); snap = { col: c, i, off: k * C, t: performance.now() }; api.snd.slab(); api.moves(log.length); } },
      hint() { const on = log.length < sol.length && log.every((v, i) => v.every((q, j) => q === sol[i][j])); if (!on) { api.say('خرجت عن أقصر طريق. تراجع خطوة ثم اطلب تلميحًا'); api.flash('undo'); return; } glow = { s: sol[log.length], t: performance.now() }; api.say(`اسحب هذا ${glow.s[0] ? 'العمود' : 'الصف'} ${['', 'خانة واحدة', 'خانتين', '3 خانات'][Math.abs(glow.s[2])]}`); b.wake(); },
      solution: () => sol.map(([c, i, k]) => () => go(!!c, i, k, 0)), pace: 620,
      draw(g, now) {
        let live = false, mv = drag?.col !== undefined ? { col: drag.col, i: drag.col ? drag.c : drag.r, off: drag.off } : null; if (!mv && snap) { const k = (now - snap.t) / (api.calm ? 1 : 190); if (k < 1) { live = true; mv = { col: snap.col, i: snap.i, off: snap.off * (1 - k) ** 3 }; } else snap = null; }
        g.save(); g.beginPath(); g.rect(X, Y, W * C, H * C); g.clip();
        for (let p = 0; p < W * H; p++) { const c = p % W, r = p / W | 0; if (mv && (mv.col ? c : r) === mv.i) continue; b.put('z' + m[p], X + (c + .5) * C, Y + (r + .5) * C); }
        if (mv) { const n = mv.col ? H : W; if (mv.col) { g.fillStyle = 'rgba(20,14,10,.45)'; g.fillRect(X + mv.i * C - 5, Y, C + 10, H * C); } else { g.fillStyle = 'rgba(20,14,10,.45)'; g.fillRect(X, Y + mv.i * C - 3, W * C, C + 10); } for (let j = 0; j < n; j++) for (const w of [-n, 0, n]) { const q = (j + .5) * C + (((mv.off % (n * C)) + n * C) % (n * C)) + w * C; if (q < -C || q > (n + 1) * C) continue; mv.col ? b.put('z' + m[j * W + mv.i], X + (mv.i + .5) * C, Y + q) : b.put('z' + m[mv.i * W + j], X + q, Y + (mv.i + .5) * C); } }
        g.restore();
        const s = 20.5, gx = 215 - W * s / 2, gy = 98; g.fillStyle = 'rgba(12,34,42,.5)'; g.fillRect(gx - 4, gy - 1, W * s + 11, H * s + 9); g.fillStyle = api.night ? '#a58c5c' : '#ecd29a'; g.fillRect(gx - 5, gy - 5, W * s + 10, H * s + 10); goal.forEach((v, p) => b.put('z' + v, gx + (p % W + .5) * s, gy + ((p / W | 0) + .5) * s, { s: s / 71.5, lit: 1 }));
        if (glow) { const [c, i, k] = glow.s, e = now - glow.t; if (e > 2800) glow = null; else { live = true; const f = Math.sin(e / 150) * .25 + .55; g.strokeStyle = `rgba(255,214,90,${f + .2})`; g.lineWidth = 5; c ? g.strokeRect(X + i * C, Y, C, H * C) : g.strokeRect(X, Y + i * C, W * C, C); const t = e % 900 / 900, d = Math.sign(k), x = c ? X + (i + .5) * C : 215 + d * (t - .5) * 150, y = c ? Y + H * C / 2 + d * (t - .5) * 150 : Y + (i + .5) * C; api.arrow(g, x, y, c ? (d > 0 ? Math.PI : 0) : d * Math.PI / 2, 1 - Math.abs(t - .5), 1.7); } }
        if (big) { const z = 56, u = 215 - W * z / 2, v = Y + H * C / 2 - H * z / 2; g.fillStyle = 'rgba(12,24,30,.62)'; g.fillRect(X, Y, W * C, H * C); g.fillStyle = '#ecd29a'; g.fillRect(u - 9, v - 9, W * z + 18, H * z + 18); goal.forEach((q, p) => b.put('z' + q, u + (p % W + .5) * z, v + ((p / W | 0) + .5) * z, { s: z / 71.5, lit: 1 })); }
        return live;
      }
    };
  }
};
