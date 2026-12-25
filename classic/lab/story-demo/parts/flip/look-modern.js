// The lights, drawn by hand: the smallest look a kind of play may have.
import * as R from './rules.js'; import { rr } from '../../../../engines/lab/3/kit.js';
const X = 95, Y = 280, C = 80, cell = (x, y) => { const a = Math.floor((x - X) / C), b = Math.floor((y - Y) / C); return a < 0 || b < 0 || a > 2 || b > 2 ? null : b * 3 + a; };
function scene(g, b, api) { g.fillStyle = api.night ? '#1c2836' : '#e9d9b6'; g.fillRect(b.x, b.y, b.w, b.h); }
function make(api) {
  let lit = [], at = null, glow = null; const go = c => { api.snd.cut('hit', { len: .2, vol: .4 }); api.commit(R.apply(api.st, api.s, c)); };
  return {
    sync(first) { at = glow = null; if (first) lit = api.s.slice(); }, rush() { lit = api.s.slice(); }, down(x, y) { glow = null; at = cell(x, y); }, move() {}, up(x, y) { const c = cell(x, y); if (c !== null && c === at && !api.over) go(c); at = null; },
    tick(dt) { let live = glow !== null; lit = lit.map((v, i) => { const w = api.s[i]; if (Math.abs(w - v) < .02) return w; live = true; return v + (w - v) * Math.min(1, dt * 12); }); return live; },
    async play(c) { go(c); await new Promise(r => setTimeout(r, 260)); }, glow(c) { glow = c; },
    draw(g, now) { lit.forEach((v, i) => { const x = X + i % 3 * C, y = Y + (i / 3 | 0) * C; g.fillStyle = `rgb(${70 + 180 * v},${80 + 110 * v},${95 - 30 * v})`; rr(g, x + 5, y + 5, C - 10, C - 10, 14); g.fill(); if (glow === i) { g.strokeStyle = '#fff'; g.lineWidth = 4 + Math.sin(now / 150) * 2; g.stroke(); } }); }
  };
}
export default { sounds: ['hit'], color: { day: '#e9d9b6', night: '#1c2836' }, top: 130, bottom: 660, scene, make };
