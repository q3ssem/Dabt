// Picture logic. Numbers say how many stones sit together in each line; some numbers are missing.
// The painted board: its motion lives here beside its drawing; what is right or possible is asked of the rules.
import { ease, settle } from '../../engines/coast/1/motion.js'; import { scenery } from '../../engines/coast/1/scenery.js'; import { fit, soft } from '../../engines/coast/1/mini.js';
import { W, H, runs, clues, LINES, cells, think } from './rules.js'; import { PARTS } from './parts.js';
const C = 33, X = 84, Y = 232, INK = { r: '#c4502f', b: '#2a5fa3', t: '#2a9097', y: '#e6ad35', w: '#f6eeda', g: '#5a9340', o: '#e07f33', k: '#4b3a33', p: '#e27a9b', s: '#d8b276', l: '#8cc7d6' };
const tints = new Map();
/** a stage's small picture in the list: its real layout, never a stock drawing */
function mini(g, S, n, done) { fit(g, 10, 14); const K = { r: '#c4502f', b: '#2a5fa3', t: '#2a9097', y: '#e6ad35', w: '#f6eeda', g: '#5a9340', o: '#e07f33', k: '#4b3a33', p: '#e27a9b', s: '#d8b276', l: '#8cc7d6' }; if (done) [...S.art].forEach((v, p) => { g.fillStyle = K[v] || (n ? '#28434f' : '#dfe3d0'); g.fillRect(p % 10 + .04, (p / 10 | 0) + .04, .92, .92); }); else { const { rows } = clues(S); g.lineCap = 'round'; g.lineWidth = .56; rows.forEach((c, y) => { if (!c) { g.fillStyle = soft(n); for (const x of [4, 5, 6]) { g.beginPath(); g.arc(x, y + .5, .17, 0, 7); g.fill(); } return; } let x = (10 - c.reduce((a, v) => a + v, c.length - 1)) / 2; for (const v of c) { g.strokeStyle = n ? '#4fb0b4' : '#1f7a84'; g.beginPath(); g.moveTo(x + .3, y + .5); g.lineTo(x + n - .3, y + .5); g.stroke(); x += n + 1; } }); } }
/** where the lanterns stand at night, how far they reach, and the sky's own colour from top to bottom */
const DUSK = { at: [[30, 768], [400, 768]], r: 330, k: .5, sky: ['#4d5d92', '#5c679a', '#535c8e'] };
export default {
  low: 'light', scored: false,
  packKey: (S, n) => n ? 'n' : 'd',
  ...scenery({ parts: PARTS, dusk: DUSK }),
  mini,
  create(b, st, api) {
    const art = [...st.art], want = art.map(c => c === '.' ? 0 : 1), { rows, cols } = clues(st), all = want.reduce((a, v) => a + v); let m, log, mark = false, paint, show, look, bad, born, gone, shine, told;
    const cx = p => X + (p % W + .5) * C, cy = p => Y + ((p / W | 0) + .5) * C, start = () => { m = Array(W * H).fill(null); log = []; paint = show = look = bad = null; born = new Map(); gone = []; shine = []; told = null; }; start();
    const clueOf = i => i < H ? rows[i] : cols[i - H], good = i => { const c = clueOf(i); return c && JSON.stringify(runs(cells(i).map(p => m[p] === 1))) === JSON.stringify(c); }, solved = () => { for (let i = 0; i < LINES; i++) if (clueOf(i) && !good(i)) return false; return m.every((v, p) => (v === 1 ? 1 : 0) === want[p]); };
    const at = (x, y) => { const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C); return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c; }, tool = { icon: 'stone', label: api.word('stone'), run: () => { mark = !mark; tool.icon = mark ? 'mark' : 'stone'; tool.label = mark ? api.word('mark') : api.word('stone'); api.retool(); api.snd.shutter(); } };
    const voice = () => paint.v === 1 ? api.snd.tap(paint.n++) : paint.v === 0 ? api.snd.tap(paint.n++, .45) : api.snd.air(1500, 600, .1, 0, .16);
    const set = (p, v, at = 0) => { if (m[p] === v) return; const now = performance.now(); if (m[p] === 1 && !api.calm) gone.push({ p, t: now }); m[p] = v; born.set(p, now + at); if (v === 1) setTimeout(() => m[p] === 1 && b.burst(cx(p), cy(p) + 9, 3, { dir: 1.57, arc: 2.6, v: 46, r: 1.9, life: .4, o: .7, col: ['#e9d9b4', '#cdb68a'] }), 90 + at); };
    // a line whose stones now match its numbers lights up once
    const lines = quiet => { const ok = Array.from({ length: LINES }, (_, i) => !!clueOf(i)?.length && good(i)); if (told && !quiet) { let k = 0; ok.forEach((v, i) => { if (v && !told[i]) { shine.push({ i, t: performance.now() + k * 90 }); api.snd.chime(k + 2, .6); k++; } }); if (k) api.buzz(8); } told = ok; };
    const finish = () => { api.moves(m.filter(v => v === 1).length); if (!show && solved()) { show = performance.now(); shine = []; if (!api.calm) for (let i = 0; i < 7; i++) setTimeout(() => show && api.snd.chime(i, .7), 180 + i * 150); api.win(1900); } else if (!show) lines(); }; lines(1);
    return {
      par: all, count: () => m.filter(v => v === 1).length, scored: false, moves: () => log.length, reset: start, state: () => ({ m, log }), load(s) { m = s.m; log = s.log; lines(1); }, tool,
      teach() { let y = 0, n = 0; rows.forEach((c, i) => { if (c && c.length === 1 && c[0] > n) { n = c[0]; y = i; } }); const l = cells(y).filter(p => want[p]); return l.length > 1 ? l.map(p => [cx(p), cy(p)]) : null; }, 
      down(x, y) { if (api.busy() || show) return; const p = at(x, y); if (p < 0) return; const v = mark ? 0 : 1; paint = { v: m[p] === v ? null : v, was: m[p], old: m.slice(), p0: p, axis: 0 }; look = bad = null; set(p, paint.v); paint.n = 0; voice(); api.buzz(4); },
      move(x, y) { if (!paint) return; let p = at(x, y); if (p < 0) return; const o = paint.p0; if (!paint.axis && p !== o) paint.axis = Math.abs(p % W - o % W) >= Math.abs((p / W | 0) - (o / W | 0)) ? 1 : 2; if (paint.axis === 1) p = (o / W | 0) * W + p % W; if (paint.axis === 2) p = (p / W | 0) * W + o % W; const d = paint.axis === 2 ? W : 1; // fill every cell the finger crossed, however fast it went
        for (let q = paint.at ?? o; ; q += Math.sign(p - q) * d) { if (m[q] !== paint.v && m[q] === paint.was) { set(q, paint.v); voice(); } if (q === p) break; } paint.at = p; },
      up() { if (!paint) return; log.push(paint.old); paint = null; finish(); },
      undo() { if (log.length && !show) { const o = log.pop(); o.forEach((v, p) => set(p, v)); m = o; api.snd.air(1500, 600, .1, 0, .16); finish(); } },
      hint() {
        const e = m.findIndex((v, p) => v !== null && v !== want[p]); if (e >= 0) { bad = { p: e, t: performance.now() }; api.say(api.word('wrong')); b.wake(); return; }
        const r = think(st, m); if (r?.line !== undefined) { look = { i: r.line, t: performance.now() }; api.say(api.word('settled')); } else if (r) { bad = { p: r.cell, t: performance.now(), c: '#ffd84f' }; api.say(api.word('suppose')); } b.wake();
      },
      solution: () => Array.from({ length: H }, (_, y) => () => { log.push(m.slice()); cells(y).forEach((p, i) => set(p, want[p] || null, i * 14)); api.snd.tap(y); finish(); b.wake(); }), pace: 170,
      draw(g, now) {
        let live = false; const ink = api.night ? '#f5e8cb' : '#3a2618', faint = api.night ? '#8d93a8' : '#a8927a'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const hot = paint ? (paint.at ?? paint.p0) : -1; if (hot >= 0) { g.fillStyle = 'rgba(214,150,40,.26)'; g.fillRect(4, Y + (hot / W | 0) * C, 80, C); g.fillRect(X + hot % W * C, 138, C, Y - 138); g.fillStyle = 'rgba(214,150,40,.16)'; g.fillRect(X, Y + (hot / W | 0) * C, W * C, C); g.fillRect(X + hot % W * C, Y, C, H * C); }
        if (look) { const k = (now - look.t) / 3000; if (k > 1) look = null; else { live = true; g.fillStyle = `rgba(230,160,30,${(.22 + .2 * Math.sin(now / 130)) * (1 - k * k)})`; look.i < H ? g.fillRect(4, Y + look.i * C, 80 + W * C, C) : g.fillRect(X + (look.i - H) * C, 138, C, Y - 138 + H * C); } }
        for (let i = shine.length; i--;) { const o = shine[i], k = (now - o.t) / 520; live = true; if (k > 1) { shine.splice(i, 1); continue; } if (k < 0) continue; }
        if (!show || now - show < 700) { const a = show ? 1 - (now - show) / 700 : 1; g.globalAlpha = a; g.font = '700 18px T,sans-serif'; g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = api.night ? 'rgba(20,24,46,.75)' : 'rgba(255,246,224,.7)'; const word = (t, u, v) => { g.strokeText(t, u, v); g.fillText(t, u, v); };
          rows.forEach((c, y) => { const v = Y + (y + .5) * C + 1; g.fillStyle = c && good(y) ? faint : ink; if (!c) word('؟', 60, v); else [...c].reverse().forEach((n, i) => word(n, 61 - i * 18.5, v)); });
          cols.forEach((c, x) => { const u = X + (x + .5) * C; g.fillStyle = c && good(H + x) ? faint : ink; if (!c) word('؟', u, 211); else [...c].reverse().forEach((n, i) => word(n, u, 212 - i * 18.5)); }); g.globalAlpha = 1; }
        for (let p = 0; p < W * H; p++) {
          const x = cx(p), y = cy(p), t = show ? (now - show - (p % W + (p / W | 0)) * 45) / 340 : -1, k = Math.max(0, Math.min(1, t)); if (show && k < 1) live = true; const v = 't' + (p * 5 + (p / W | 0) * 3) % 4;
          if (m[p] === 1 || k > .5) { let s = 1; const bt = born.get(p); if (bt && !api.calm) { const q = (now - bt) / 1000; if (q < 0) { live = true; continue; } if (q < .5) { live = true; s = 1.5 - .5 * Math.min(1.12, settle(q, 4.2, .5)); } else born.delete(p); } const flip = k > 0 && k < 1 ? Math.abs(Math.cos(k * Math.PI)) : 1; tile(g, v, x, y, k > .5 ? INK[art[p]] || (api.night ? '#41566b' : '#dfe9dd') : (api.night ? ['#48b3b8', '#3fa5ac', '#52bcbe', '#43abb1'] : ['#1f6f78', '#1b636d', '#257a80', '#1d6a75'])[+v[1]], s, flip, k > .5); }
          else if (m[p] === 0 && !show) b.put('x', x, y, { lit: api.night ? 1 : 0 });
        }
        gone = gone.filter(o => now - o.t < 220); for (const o of gone) { live = true; const k = (now - o.t) / 220; g.globalAlpha = 1 - k; tile(g, 't' + (o.p * 5 + (o.p / W | 0) * 3) % 4, cx(o.p) + k * 5, cy(o.p) + k * k * 22, '#1f6f78', 1 - k * .3, 1); g.globalAlpha = 1; }
        // light runs along a finished line, and across the whole wall once the picture is out
        const gleam = (x, y, w, h, u, v, a) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(u, v, 0, u, v, 58); r.addColorStop(0, `rgba(255,236,170,${a})`); r.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = r; g.fillRect(x, y, w, h); g.restore(); };
        for (const o of shine) { const k = (now - o.t) / 520; if (k < 0 || k > 1) continue; const e = ease(k), a = Math.sin(k * Math.PI) * .75; o.i < H ? gleam(X, Y + o.i * C, W * C, C, X + e * W * C, Y + (o.i + .5) * C, a) : gleam(X + (o.i - H) * C, Y, C, H * C, X + (o.i - H + .5) * C, Y + e * H * C, a); }
        if (show && !api.calm) { const k = (now - show - 1150) / 620; if (k < 1) live = true; if (k > 0 && k < 1) { g.save(); g.beginPath(); g.rect(X, Y, W * C, H * C); g.clip(); g.globalCompositeOperation = 'lighter'; const u = X - 160 + k * (W * C + 480), r = g.createLinearGradient(u - 70, 0, u + 70, 60); r.addColorStop(0, 'rgba(255,240,190,0)'); r.addColorStop(.5, 'rgba(255,240,190,.5)'); r.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = r; g.fillRect(X, Y, W * C, H * C); g.restore(); } }
        if (paint?.at !== undefined && paint.at !== paint.p0) { const n = Math.abs(paint.at - paint.p0) / (paint.axis === 2 ? W : 1) + 1, u = Math.max(24, Math.min(406, cx(paint.at))), v = Math.max(150, cy(paint.at) - 52); g.fillStyle = '#2b1b10'; g.beginPath(); g.arc(u, v, 19, 0, 7); g.fill(); g.fillStyle = '#ffe3a0'; g.font = '700 20px T,sans-serif'; g.fillText(n, u, v + 1.5); }
        if (bad) { if (!api.pulse(g, cx(bad.p), cy(bad.p), 15, now - bad.t, bad.c || '#e0341f')) bad = null; else live = true; } return live;
      }
    };
    // a white stone tinted once per colour, then reused
    function tile(g, v, x, y, col, s, fx, lit) { const from = lit ? b.pack.sheet : b.pack.dim, key = v + col + (lit ? 'l' : '') + (api.night ? 'n' : ''); let c = tints.get(key); if (!c || c.src !== from) { const q = b.pack.map[v]; c = document.createElement('canvas'); c.width = q[2]; c.height = q[3]; c.src = from; const u = c.getContext('2d'); u.drawImage(from, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); u.globalCompositeOperation = 'multiply'; u.fillStyle = col; u.fillRect(0, 0, q[2], q[3]); u.globalCompositeOperation = 'destination-in'; u.drawImage(from, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); tints.set(key, c); } const w = C * s * 1.03; g.fillStyle = 'rgba(40,24,14,.28)'; g.fillRect(x - w * fx / 2 + 3.5, y - w / 2 + 4.5, (w - 4) * fx, w - 4); g.drawImage(c, x - w * fx / 2, y - w / 2, w * fx, w); }
  }
};
