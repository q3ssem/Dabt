// The crossword, in Arabic, read from the right; written on a newspaper on a café table.
// The rules alone: no drawing, no sound, no words.
import { inBox, clamp } from '../../engines/math/1.js';
import stages from './stages.js';
export default {
  id: 'xword', mode: 'stages', stages, sayY: 380, tools: ['reset', 'hint', 'sound'],
  create(st, api) {
    const { emit } = api;
    const KEYS = [api.word('row1'), api.word('row2'), api.word('row3'), api.word('row4')].map(r => [...r]), Wd = st.p.map(([w, r, c, d, q], i) => ({ w, r, c, d, q, i, cells: [...w].map((ch, j) => (r + (d ? j : 0)) * 20 + c + (d ? 0 : j)) })), want = new Map();
    Wd.forEach(w => w.cells.forEach((k, j) => want.set(k, w.w[j])));
    const S = Math.min(388 / st.w, 366 / st.h, 58), OX = 215 + st.w * S / 2, OY = 314 - st.h * S / 2, xy = k => [OX - (k % 20 + .5) * S, OY + ((k / 20 | 0) + .5) * S];
    let fill, lock, cur, pos, hints, won, flash = {}, press = null;
    /* four rows of eight or seven: a key is 53 wide and its touch 57 high, so both are over 44 on the glass of a 390 by 844 phone */
    const KW = 53, KH = 49, KY = 606, kx = (r, i) => 215 + ((KEYS[r].length - 1) / 2 - i) * KW, order = Wd.slice().sort((a, b) => a.d - b.d || a.r - b.r || a.c - b.c);
    function start() { const s = api.xw?.[Wd[0].w]; fill = new Map(); lock = new Set(); cur = order[0]; pos = 0; hints = 0; won = 0; hud(); api.wake(); }
    const hud = () => api.hud(api.word('tally', Wd.filter(w => lock.has(w.i)).length, Wd.length)), fixed = k => Wd.some(w => lock.has(w.i) && w.cells.includes(k));
    start();
    function check(k) { for (const w of Wd) if (!lock.has(w.i) && (k === undefined || w.cells.includes(k)) && w.cells.every(c => fill.has(c))) { if (w.cells.every(c => fill.get(c) === want.get(c))) { lock.add(w.i); w.cells.forEach((c, j) => { flash[c] = 1 + j * .12; }); emit('solved', { lock }); api.buzz(10); } else if (w === cur) { emit('no'); w.shake = 1; } } hud(); if (lock.size === Wd.length && !won) { won = 1; for (let i = 0; i < 5; i++) emit('spark', { i }); api.win(hints ? hints < 3 ? 2 : 1 : 3); } else if (lock.has(cur.i)) { const n = order.findIndex(w => w === cur); const nx = [...order.slice(n + 1), ...order.slice(0, n)].find(w => !lock.has(w.i)); if (nx) go(nx); } }
    const go = (w, p) => { cur = w; pos = p ?? Math.max(0, w.cells.findIndex(c => !fill.has(c))); api.wake(); };
    function type(ch) { if (won) return; emit('tap'); if (ch === '⌫') { const c = cur.cells[pos]; if (fill.has(c) && !fixed(c)) fill.delete(c); else { let p = pos - 1; while (p >= 0 && fixed(cur.cells[p])) p--; if (p >= 0) { pos = p; fill.delete(cur.cells[p]); } } return; } const c = cur.cells[pos]; if (!fixed(c)) fill.set(c, ch); let p = pos + 1; while (p < cur.cells.length && fixed(cur.cells[p])) p++; const w = cur; if (p < cur.cells.length) pos = p; check(c); }
    const NAV = [{ x: 398, y: 552, w: 44, h: 60 }, { x: 32, y: 552, w: 44, h: 60 }];
    let busy;
    return {
      /* what the look may see */
      order, get cur() { return cur; }, want, xy, get pos() { return pos; }, get won() { return won; }, flash, fixed, S, get fill() { return fill; }, NAV, KEYS, kx, KY, KH, get press() { return press; }, KW, get busy() { return busy; },
      idle: false,
      start,
      get probe() { return () => { if (won) return null; const w = order.find(w => !lock.has(w.i)), k = w.cells.findIndex(c => fill.get(c) !== want.get(c)); if (cur !== w || pos !== k) { if (k >= 0) { const c = w.cells[k]; return { tap: xy(c), rest: 30 }; } } const ch = want.get(w.cells[pos]); for (let r = 0; r < KEYS.length; r++) { const i = KEYS[r].indexOf(ch); if (i >= 0) return { tap: [kx(r, i), KY + r * (KH + 8) + KH / 2], rest: 20 }; } return null; }; },
      undo() { type('⌫'); },
      hint() { if (won) return; const c = cur.cells.find((c, j) => j >= 0 && fill.get(c) !== want.get(c)); if (c === undefined) return; fill.set(c, want.get(c)); flash[c] = 1; hints++; emit('revealed'); api.say(hints === 1 ? api.word('twoStars') : hints === 3 ? api.word('oneStar') : api.word('revealed'), 1500); pos = Math.max(0, cur.cells.findIndex(c => !fill.has(c))); check(c); api.wake(); },
      down(x, y) { for (const [i, b] of NAV.entries()) if (inBox(x, y, b, 4)) { const n = order.indexOf(cur), L = order.length; for (let k = 1; k <= L; k++) { const w = order[(n + (i ? k : L - k) + L) % L]; if (!lock.has(w.i)) { go(w); break; } } emit('tap'); return; } if (y > KY - 6) { const r = clamp(Math.floor((y - KY) / (KH + 8)), 0, KEYS.length - 1), i = Math.floor((215 + KEYS[r].length / 2 * KW - x) / KW); if (y < KY + KEYS.length * (KH + 8) && i >= 0 && i < KEYS[r].length) { press = [r, i]; type(KEYS[r][i]); } return; } const c = Math.floor((OX - x) / S), r = Math.floor((y - OY) / S), k = r * 20 + c; if (!want.has(k)) return; const L = Wd.filter(w => w.cells.includes(k)); let w = L.find(w => w === cur); if (w && cur.cells[pos] === k && L.length > 1) w = L.find(q => q !== cur); else if (!w) w = L.find(q => !lock.has(q.i)) || L[0]; emit('tap'); go(w, w.cells.indexOf(k)); },
      up() { press = null; api.wake(); },
      step(dt) { busy = false; cur.shake = Math.max(0, (cur.shake || 0) - dt * 3); if (cur.shake) busy = true; for (const k in flash) { flash[k] = Math.max(0, flash[k] - dt * 1.8); if (flash[k]) busy = true; } }
    };
  }
};
