// The matrices: nine tiles follow hidden rules along the rows; build the missing one with your own hands.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { put, text, arrow, place, pic, rr, line, shade, disc, PAINTS } from '../../engines/paint/1/play.js';
import { art, ground, button } from '../../engines/hand/1.js';
import { props, piece, shape } from '../../engines/props/1.js';
import { T } from './rules.js';
const A = await art('bg', 'dial'); await props('tile', 'shapes');
/* a painted shape has only a thin line of its own colour: a dark edge goes under it, so that every colour stands clear of every ground */
const edged = (g, k, x, y, s, c, r = 0, w = 1.8) => { for (let i = 0; i < 8; i++) shape(g, k, x + Math.cos(i * Math.PI / 4) * w, y + Math.sin(i * Math.PI / 4) * w, s, '#24140c', 0, r); shape(g, k, x, y, s, c, 0, r); };
const SHP = ['drop', 'moon', 'tri', 'star', 'square', 'circle'], BG = ['#f7ecd2', '#b7dcc3', '#efc39c', '#b3cfe9'], one = (g, v, x, y, s) => edged(g, SHP[v.shape], x, y, s, PAINTS[v.color], v.turn * Math.PI / 2);
function paintTile(g, v) { const h = T / 2 - 4; g.fillStyle = 'rgba(12,6,4,.5)'; rr(g, -h + 1, -h + 4, h * 2, h * 2, 11); g.fill(); piece(g, 'tile', 0, 0, h * 2 + 2, h * 2 + 2); if (v.bg) { g.globalAlpha = .8; rr(g, -h + 4, -h + 4, h * 2 - 8, h * 2 - 8, 8); g.fillStyle = BG[v.bg]; g.fill(); g.globalAlpha = 1; } rr(g, -h, -h, h * 2, h * 2, 11); line(g, 2.2); if (v.ring) { rr(g, -h + 7, -h + 7, h * 2 - 14, h * 2 - 14, v.ring === 1 ? 4 : h); line(g, 6.4); line(g, 3.6, '#a8622f'); } const n = v.count + 1, L = n === 1 ? [[0, 0, 24]] : n === 2 ? [[-18, 0, 16], [18, 0, 16]] : n === 3 ? [[0, -16, 14], [-18, 15, 14], [18, 15, 14]] : [[-17, -17, 13], [17, -17, 13], [-17, 17, 13], [17, 17, 13]]; for (const [x, y, s] of L) one(g, v, x, y, s); }
function sample(g, a, v, x, y, k) { if (a === 'shape') edged(g, SHP[v.shape], x, y, 20 * k, '#9a7450'); else if (a === 'color') disc(g, x, y, 21 * k, 21 * k, PAINTS[v.color], 2.4); else if (a === 'count') text(g, String(v.count + 1), x, y, 36, '#3a281e'); else if (a === 'turn') arrow(g, x, y, v.turn * Math.PI / 2 - Math.PI / 2, 18 * k, '#e0a63c', 6); else if (a === 'bg') { rr(g, x - 21, y - 21, 42, 42, 5); g.fillStyle = BG[v.bg]; g.fill(); line(g, 2.4); } else { rr(g, x - 20, y - 20, 40, 40, v.ring === 1 ? 4 : 20); if (v.ring) line(g, 5, '#8a5432'); else { g.setLineDash([4, 5]); line(g, 2, 'rgba(90,60,40,.5)'); g.setLineDash([]); } } }
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); }, { lamps: () => [[215, 306, 280, .95], [215, 690, 260, .8]] });
  /* a dial: the painted plank, its cream window at -7 from its middle; the name stands above it, the marks and the arrow below */
  const plank = (w, h) => pic('mdial' + (w | 0), w + 4, h + 4, g => { g.imageSmoothingQuality = 'high'; rr(g, -w / 2, -h / 2, w, h, 6); g.save(); g.clip(); g.drawImage(A.dial, -w / 2, -h / 2, w, h); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,226,170,.55)'; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); rr(g, -w / 2, -h / 2, w, h, 6); line(g, 2.4); }, 1);
  const tile = (v, gh) => pic(`mx${Object.values(v)}`, T, T + 4, g => paintTile(g, v), 1);
  return {
    on: {
      spark({ at }) { bits.add(...at(8), 18, { v: 120, r: 3, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { W.G.forEach((v, i) => { const [x, y] = W.at(i); if (i < 8) put(g, tile(v), x, y); else { const show = W.phase === 'end' && !W.ok && (now / 900 | 0) % 2 ? v : W.mine; put(g, tile(show), x, y, W.phase === 'ask' ? .94 + Math.sin(now / 260) * .012 : 1); rr(g, x - T / 2 + 2, y - T / 2 + 2, T - 4, T - 4, 6); line(g, 5, W.phase === 'end' ? W.ok ? '#7fd08a' : show === v ? '#7fd08a' : '#e2583c' : '#ffcf5c'); } }); W.dials.forEach((a, i) => { const d = W.dp(i), q = W.pop[a] || 0; shade(g, d.x, d.y + d.h / 2 + 4, d.w * .56, 9, .5); put(g, plank(d.w, d.h), d.x, d.y + q * 3); text(g, W.ATT[a][0], d.x, d.y - 62 + q * 3, Math.min(18, d.w * .24), '#fff2d0', { hold: 1, edge: 3 }); sample(g, a, W.mine, d.x, d.y - 7 + q * 3, 1 + q * .1); const m = W.ATT[a][1]; for (let k = 0; k < m; k++) disc(g, d.x + ((m - 1) / 2 - k) * 12, d.y + 36 + q * 3, 3.6, 3.6, k === W.mine[a] ? '#ffcf5c' : '#5a3826', 1.2); arrow(g, d.x, d.y + 62 + q * 3, Math.PI, 10, '#ffe9b0', 4); }); P.light(g, now); button(g, W.btn); bits.draw(g, dt); }
  };
};
