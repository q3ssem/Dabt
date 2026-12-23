// The matrices: nine tiles follow hidden rules along the rows; build the missing one with your own hands.
// The painted look. It reads the rules and changes nothing in them.
import { put, text, arrow, button, place, pic, shape, PAINTS } from '../../engines/paint/1/play.js';
import { rr, line, shade, wood, disc, knob, wash, tone } from '../../engines/paint/1/kit.js';
import { wall, desk } from '../../engines/paint/1/scene.js';
import { pot, mallet, chisel } from '../../engines/paint/1/clutter.js';
import { T, C } from './rules.js';
const SHP = ['drop', 'moon', 'tri', 'star', 'square', 'circle'], BG = ['#f7ecd2', '#cfe0d2', '#e9cdb0', '#c8d6e2'], one = (g, v, x, y, s) => shape(g, SHP[v.shape], x, y, s, PAINTS[v.color], 2.2, v.turn * Math.PI / 2);
function paintTile(g, v) { const h = T / 2 - 4; rr(g, -h, -h, h * 2, h * 2, 5); g.fillStyle = wash(g, BG[v.bg], -h, -h, h * 2, h * 2, .45); g.fill(); line(g, 2.4); if (v.ring) { rr(g, -h + 7, -h + 7, h * 2 - 14, h * 2 - 14, v.ring === 1 ? 4 : h); line(g, 4.4, tone('#8a5432', -.1)); } const n = v.count + 1, L = n === 1 ? [[0, 0, 24]] : n === 2 ? [[-18, 0, 16], [18, 0, 16]] : n === 3 ? [[0, -16, 14], [-18, 15, 14], [18, 15, 14]] : [[-17, -17, 13], [17, -17, 13], [-17, 17, 13], [17, 17, 13]]; for (const [x, y, s] of L) one(g, v, x, y, s); }
function sample(g, a, v, x, y, k) { if (a === 'shape') shape(g, SHP[v.shape], x, y, 19 * k, '#8a6a4a', 2.2); else if (a === 'color') disc(g, x, y, 21 * k, 21 * k, PAINTS[v.color], 2.4); else if (a === 'count') text(g, String(v.count + 1), x, y, 36, '#3a281e'); else if (a === 'turn') arrow(g, x, y, v.turn * Math.PI / 2 - Math.PI / 2, 18 * k, '#e0a63c', 6); else if (a === 'bg') { rr(g, x - 21, y - 21, 42, 42, 5); g.fillStyle = BG[v.bg]; g.fill(); line(g, 2.4); } else { rr(g, x - 20, y - 20, 40, 40, v.ring === 1 ? 4 : 20); if (v.ring) line(g, 5, '#8a5432'); else { g.setLineDash([4, 5]); line(g, 2, 'rgba(90,60,40,.5)'); g.setLineDash([]); } } }
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { wall(g, X, 540, '#c2a87e', { pat: 3 }); desk(g, X, 506, '#7d4c2e'); shade(g, 215, 488, 190, 18, .4); wood(g, C[0] - T * 1.5 - 24, C[1] - T * 1.5 - 24, T * 3 + 48, T * 3 + 48, '#7a4a2e', { r: 8, n: 150 }); rr(g, C[0] - T * 1.5 - 4, C[1] - T * 1.5 - 4, T * 3 + 8, T * 3 + 8, 4); g.fillStyle = '#3f2a20'; g.fill(); line(g, 2.4); for (const a of [-1, 1]) for (const b of [-1, 1]) knob(g, C[0] + a * (T * 1.5 + 14), C[1] + b * (T * 1.5 + 14), 4.6); }, { lamps: () => [[215, 306, 280, .95], [215, 690, 260, .8]],
    dress(g, X) { pot(g, 26, 520, .72, '', 4, '#2f7f80'); pot(g, 406, 520, .72, '#d8447f', 7); mallet(g, 58, 846, -.2); chisel(g, 376, 850, .3); }
  });
  const tile = (v, gh) => pic(`mx${Object.values(v)}`, T, T, g => paintTile(g, v));
  return {
    on: {
      spark({ at }) { bits.add(...at(8), 18, { v: 120, r: 3, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { W.G.forEach((v, i) => { const [x, y] = W.at(i); if (i < 8) put(g, tile(v), x, y); else { const show = W.phase === 'end' && !W.ok && (now / 900 | 0) % 2 ? v : W.mine; put(g, tile(show), x, y, W.phase === 'ask' ? .94 + Math.sin(now / 260) * .012 : 1); rr(g, x - T / 2 + 2, y - T / 2 + 2, T - 4, T - 4, 6); line(g, 5, W.phase === 'end' ? W.ok ? '#7fd08a' : show === v ? '#7fd08a' : '#e2583c' : '#ffcf5c'); } }); W.dials.forEach((a, i) => { const d = W.dp(i), q = W.pop[a] || 0; shade(g, d.x, d.y + d.h / 2 + 4, d.w * .56, 9, .5); wood(g, d.x - d.w / 2, d.y - d.h / 2 + q * 3, d.w, d.h, '#9a6238', { r: 12, up: true, n: 30, seed: i * 31 }); text(g, W.ATT[a][0], d.x, d.y - 62 + q * 3, Math.min(18, d.w * .24), '#fff2d0', { hold: 1 }); rr(g, d.x - 31, d.y - 42 + q * 3, 62, 62, 8); g.fillStyle = '#fbf2dc'; g.fill(); line(g, 2.2); sample(g, a, W.mine, d.x, d.y - 11 + q * 3, 1 + q * .1); const m = W.ATT[a][1]; for (let k = 0; k < m; k++) disc(g, d.x + ((m - 1) / 2 - k) * 12, d.y + 36 + q * 3, 3.6, 3.6, k === W.mine[a] ? '#ffcf5c' : '#5a3826', 1.2); arrow(g, d.x, d.y + 62 + q * 3, Math.PI, 9, '#fbeecb', 3.4); }); P.light(g, now); button(g, W.btn); bits.draw(g, dt); }
  };
};
