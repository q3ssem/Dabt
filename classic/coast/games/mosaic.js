// Picture logic. Numbers say how many stones sit together in each line; some numbers are missing.
const W = 10, H = 14, C = 33, X = 84, Y = 232, INK = { r: '#c4502f', b: '#2a5fa3', t: '#2a9097', y: '#e6ad35', w: '#f6eeda', g: '#5a9340', o: '#e07f33', k: '#4b3a33', p: '#e27a9b', s: '#d8b276', l: '#8cc7d6' };
const runs = v => { const o = []; let n = 0; for (const x of v) if (x) n++; else if (n) { o.push(n); n = 0; } if (n) o.push(n); return o; };
export function clues(st) { const a = [...st.art].map(c => c !== '.'); return { rows: Array.from({ length: H }, (_, y) => st.hr.includes(y) ? null : runs(a.slice(y * W, y * W + W))), cols: Array.from({ length: W }, (_, x) => st.hc.includes(x) ? null : runs(Array.from({ length: H }, (_, y) => a[y * W + x]))) }; }
const LINES = W + H, cells = i => i < H ? Array.from({ length: W }, (_, x) => i * W + x) : Array.from({ length: H }, (_, y) => y * W + i - H);
/** what a single line proves: cells that are the same in every arrangement that still fits */
export function prove(clue, now) {
  const n = now.length, can = Array.from({ length: n }, () => [false, false]), pick = Array(n);
  const walk = (i, k) => { if (k === clue.length) { for (let j = i; j < n; j++) { if (now[j] === 1) return; pick[j] = 0; } pick.forEach((v, j) => can[j][v] = true); return; } for (let s = i; s + clue[k] <= n; s++) { if (s > i && now[s - 1] === 1) return; if (s > i) pick[s - 1] = 0; let ok = true; for (let j = s; j < s + clue[k]; j++) { if (now[j] === 0) { ok = false; break; } } if (!ok) continue; if (s + clue[k] < n && now[s + clue[k]] === 1) continue; for (let j = s; j < s + clue[k]; j++) pick[j] = 1; if (s + clue[k] < n) { pick[s + clue[k]] = 0; walk(s + clue[k] + 1, k + 1); } else walk(n, k + 1); } };
  walk(0, 0); return can.map(([z, o]) => z && o ? null : o ? 1 : 0);
}
export default {
  id: 'mosaic', name: 'فسيفساء الجدار', top: 'dark', low: 'light',
  brief: 'الأرقام تخبرك كم حجرًا متجاورًا في كل سطر. أكمل الصورة المخفية',
  help: ['الرقم يعني عدد الأحجار المتلاصقة في السطر، وبين كل مجموعة وأخرى فراغ واحد على الأقل. تُقرأ أرقام الصفوف من اليسار إلى اليمين.', 'علامة الاستفهام سطر ضاعت أرقامه، فاستنتجه من السطور التي تقطعه.', 'اسحب إصبعك لوضع عدة أحجار. بدّل إلى «علامة» لتحديد الخانات الفارغة.'],
  create(b, st, api) {
    const art = [...st.art], want = art.map(c => c === '.' ? 0 : 1), { rows, cols } = clues(st), all = want.reduce((a, v) => a + v); let m, log, mark = false, paint, show, look, bad, born;
    const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, start = () => { m = Array(W * H).fill(null); log = []; paint = show = look = bad = null; born = new Map(); }; start();
    const clueOf = i => i < H ? rows[i] : cols[i - H], good = i => { const c = clueOf(i); return c && JSON.stringify(runs(cells(i).map(p => m[p] === 1))) === JSON.stringify(c); }, solved = () => { for (let i = 0; i < LINES; i++) if (clueOf(i) && !good(i)) return false; return m.every((v, p) => (v === 1 ? 1 : 0) === want[p]); };
    const at = (x, y) => { const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c; }, tool = { icon: 'stone', label: 'حجر', run: () => { mark = !mark; tool.icon = mark ? 'mark' : 'stone'; tool.label = mark ? 'علامة' : 'حجر'; api.retool(); api.snd.shutter(); } };
    const set = (p, v) => { if (m[p] === v) return; m[p] = v; born.set(p, performance.now()); }, finish = () => { api.moves(m.filter(v => v === 1).length); if (!show && solved()) { show = performance.now(); api.win(1500); } };
    return {
      par: all, unit: 'حجرًا', count: () => m.filter(v => v === 1).length, scored: false, moves: () => log.length, reset: start, state: () => ({ m, log }), load(s) { m = s.m; log = s.log; }, tool,
      down(x, y) { if (api.busy() || show) return; const p = at(x, y); if (p < 0) return; const v = mark ? 0 : 1; paint = { v: m[p] === v ? null : v, was: m[p], old: m.slice(), p0: p, axis: 0 }; look = bad = null; set(p, paint.v); paint.v === null ? api.snd.no() : api.snd.stone(); },
      move(x, y) { if (!paint) return; let p = at(x, y); if (p < 0) return; const o = paint.p0; if (!paint.axis && p !== o) paint.axis = Math.abs(p % W - o % W) >= Math.abs((p / W | 0) - (o / W | 0)) ? 1 : 2; if (paint.axis === 1) p = (o / W | 0) * W + p % W; if (paint.axis === 2) p = (p / W | 0) * W + o % W; const d = paint.axis === 2 ? W : 1; // fill every cell the finger crossed, however fast it went
        for (let q = paint.at ?? o; ; q += Math.sign(p - q) * d) { if (m[q] !== paint.v && m[q] === paint.was) { set(q, paint.v); api.snd.stone(); } if (q === p) break; } paint.at = p; },
      up() { if (!paint) return; log.push(paint.old); paint = null; finish(); },
      undo() { if (log.length && !show) { m = log.pop(); finish(); } },
      hint() {
        const e = m.findIndex((v, p) => v !== null && v !== want[p]); if (e >= 0) { bad = { p: e, t: performance.now() }; api.say('هذه الخانة ليست صحيحة'); b.wake(); return; }
        for (let i = 0; i < LINES; i++) { if (!clueOf(i)) continue; const c = cells(i), r = prove(clueOf(i), c.map(p => m[p])); if (r.some((v, j) => v !== null && m[c[j]] === null)) { look = { i, t: performance.now() }; api.say('في هذا السطر خانة محسومة'); b.wake(); return; } }
      },
      solution: () => Array.from({ length: H }, (_, y) => () => { log.push(m.slice()); cells(y).forEach(p => set(p, want[p] || null)); api.snd.stone(); finish(); b.wake(); }), pace: 170,
      draw(g, now) {
        let live = false; const ink = api.night ? '#f5e8cb' : '#3a2618', faint = api.night ? 'rgba(245,232,203,.38)' : 'rgba(58,38,24,.34)'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const hot = paint ? (paint.at ?? paint.p0) : -1; if (hot >= 0) { g.fillStyle = 'rgba(214,150,40,.26)'; g.fillRect(4, Y + (hot / W | 0) * C, 80, C); g.fillRect(X + hot % W * C, 138, C, Y - 138); g.fillStyle = 'rgba(214,150,40,.16)'; g.fillRect(X, Y + (hot / W | 0) * C, W * C, C); g.fillRect(X + hot % W * C, Y, C, H * C); }
        if (look) { const k = (now - look.t) / 3000; if (k > 1) look = null; else { live = true; g.fillStyle = `rgba(230,160,30,${(.22 + .2 * Math.sin(now / 130)) * (1 - k * k)})`; look.i < H ? g.fillRect(4, Y + look.i * C, 80 + W * C, C) : g.fillRect(X + (look.i - H) * C, 138, C, Y - 138 + H * C); } }
        if (!show || now - show < 700) { const a = show ? 1 - (now - show) / 700 : 1; g.globalAlpha = a; g.font = '700 18px T,sans-serif';
          rows.forEach((c, y) => { const v = Y + (y + .5) * C + 1; g.fillStyle = c && good(y) ? faint : ink; if (!c) g.fillText('؟', 60, v); else [...c].reverse().forEach((n, i) => g.fillText(n, 61 - i * 18.5, v)); });
          cols.forEach((c, x) => { const u = X + (x + .5) * C; g.fillStyle = c && good(H + x) ? faint : ink; if (!c) g.fillText('؟', u, 211); else [...c].reverse().forEach((n, i) => g.fillText(n, u, 212 - i * 18.5)); }); g.globalAlpha = 1; }
        for (let p = 0; p < W * H; p++) {
          const x = cx(p), y = cy(p), t = show ? (now - show - (p % W + (p / W | 0)) * 45) / 340 : -1, k = Math.max(0, Math.min(1, t)); if (show && k < 1) live = true; const v = 't' + (p * 5 + (p / W | 0) * 3) % 4;
          if (m[p] === 1 || k > .5) { let s = 1; const bt = born.get(p); if (bt) { const q = (now - bt) / 130; if (q < 1) { live = true; s = 1.35 - .35 * q; } else born.delete(p); } const flip = k > 0 && k < 1 ? Math.abs(Math.cos(k * Math.PI)) : 1; tile(g, v, x, y, k > .5 ? INK[art[p]] || '#dfe9dd' : ['#1f6f78', '#1b636d', '#257a80', '#1d6a75'][+v[1]], s, flip); }
          else if (m[p] === 0 && !show) b.put('x', x, y, { lit: api.night ? 1 : 0 });
        }
        if (paint?.at !== undefined && paint.at !== paint.p0) { const n = Math.abs(paint.at - paint.p0) / (paint.axis === 2 ? W : 1) + 1, u = Math.max(24, Math.min(406, cx(paint.at))), v = Math.max(150, cy(paint.at) - 52); g.fillStyle = '#2b1b10'; g.beginPath(); g.arc(u, v, 19, 0, 7); g.fill(); g.fillStyle = '#ffe3a0'; g.font = '700 20px T,sans-serif'; g.fillText(n, u, v + 1.5); }
        if (bad) { if (!api.pulse(g, cx(bad.p), cy(bad.p), 15, now - bad.t, '#e0341f')) bad = null; else live = true; } return live;
      }
    };
    // a white stone tinted once per colour, then reused
    function tile(g, v, x, y, col, s, fx) { const key = v + col + (api.night ? 'n' : ''); let c = tints.get(key); if (!c || c.src !== b.pack.dim) { const q = b.pack.map[v]; c = document.createElement('canvas'); c.width = q[2]; c.height = q[3]; c.src = b.pack.dim; const u = c.getContext('2d'); u.drawImage(b.pack.dim, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); u.globalCompositeOperation = 'multiply'; u.fillStyle = col; u.fillRect(0, 0, q[2], q[3]); u.globalCompositeOperation = 'destination-in'; u.drawImage(b.pack.dim, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); tints.set(key, c); } const w = C * s * 1.03; g.fillStyle = 'rgba(40,24,14,.28)'; g.fillRect(x - w * fx / 2 + 3.5, y - w / 2 + 4.5, (w - 4) * fx, w - 4); g.drawImage(c, x - w * fx / 2, y - w / 2, w * fx, w); }
  }
};
const tints = new Map();
