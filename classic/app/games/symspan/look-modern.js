// Mirror and places: judge a mosaic, remember a lit stone, again and again; then touch the stones in their order.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { ease, clamp } from '../../engines/math/1.js';
import { pic, put, text, place, line, glow, rr } from '../../engines/paint/1/play.js';
import { tone } from '../../engines/paint/1/kit.js';
import { art, ground, button, sprite } from '../../engines/hand/1.js';
import { C, S } from './rules.js';
const TI = ['#c4472f', '#2f8f88', '#e0a63c', '#3f6f9a'], A = await art('bg', 'stone_1', 'stone_2', 'stone_3', 'stone_lit', 'bit_1', 'bit_2', 'bit_3');
/* a piece of the mosaic in its colour, with a dark edge around it: the yellow one is faint on its light square without it */
const SIL = {}, sil = k => SIL[k] ||= (() => { const q = document.createElement('canvas'), g = q.getContext('2d'); q.width = q.height = 180; g.drawImage(A['bit_' + (k + 1)], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#24140c'; g.fillRect(0, 0, 180, 180); return q; })();
const bit = (k, c) => pic(`sb${k}${c}`, 50, 50, g => { g.imageSmoothingQuality = 'high'; for (let i = 0; i < 8; i++) g.drawImage(sil(k), -22 + Math.cos(i * Math.PI / 4) * 1.4, -22 + Math.sin(i * Math.PI / 4) * 1.4, 44, 44); put(g, sprite('bit' + k, A['bit_' + (k + 1)], 44, 44, TI[c]), 0, 0); }, 1);
/* the mosaic: a square in the light tone of its colour, and on it one of the three painted pieces in the full colour */
const mosaicOf = (g, m) => { const s = S / 6; g.imageSmoothingQuality = 'high'; g.fillStyle = '#f3e6c6'; g.fillRect(-S / 2, -S / 2, S, S); m.forEach(([c, k], i) => { const x = -S / 2 + (i % 6 + .5) * s, y = -S / 2 + ((i / 6 | 0) + .5) * s, h = s / 2 - 1.5; g.beginPath(); g.rect(x - h, y - h, h * 2, h * 2); g.fillStyle = tone(TI[c], .62); g.fill(); line(g, 1.6); put(g, bit(k, c), x, y); }); };
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); const l = g.createLinearGradient(0, C[1] - S / 2, 0, C[1] - S / 2 + 18); l.addColorStop(0, 'rgba(12,6,4,.55)'); l.addColorStop(1, 'rgba(12,6,4,0)'); g.fillStyle = l; g.fillRect(C[0] - S / 2, C[1] - S / 2, S, 18); }, { lamps: () => [[215, 380, 270, .95], [215, 780, 240, .6]] });
  const w = S / 4 - 6, rim = (g, x, y) => rr(g, x - w / 2 + 1, y - w / 2 + 1, w - 2, w - 2, 9);
  const stone = k => pic('sst' + k, w + 8, w + 12, g => { g.imageSmoothingQuality = 'high'; rr(g, -w / 2 + 1, -w / 2 + 5, w, w, 10); g.fillStyle = 'rgba(16,8,6,.6)'; g.fill(); g.drawImage(A['stone_' + (k + 1)], -w / 2, -w / 2, w, w); if (k === 2) { rr(g, -w / 2 + 1, -w / 2 + 1, w - 2, w - 2, 9); g.fillStyle = 'rgba(255,236,200,.22)'; g.fill(); } rr(g, -w / 2 + 1, -w / 2 + 1, w - 2, w - 2, 9); line(g, 2); }, 1);
  /* the lit stone has to be seen at once, by day and by night: the painted one, more light in it, and a bright rim */
  const lit = () => pic('slit', w + 14, w + 14, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.stone_lit, -w / 2 - 2, -w / 2 - 2, w + 4, w + 4); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,176,40,.5)'; rr(g, -w / 2, -w / 2, w, w, 9); g.fill(); glow(g, 0, 0, w * .7, '#ffe08a', .75); g.globalCompositeOperation = 'source-over'; rr(g, -w / 2 - 1, -w / 2 - 1, w + 2, w + 2, 10); line(g, 6.5); rr(g, -w / 2 - 1, -w / 2 - 1, w + 2, w + 2, 10); line(g, 3, '#ffe58a'); }, 1);
  return {
    on: {
      spark({ cell, k }) { bits.add(...cell(k), 6, { v: 100, r: 2.8, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const m = W.phase === 'judge' || W.phase === 'gap'; if (m) { const e = api.calm ? 1 : ease(W.t * 4), out = W.phase === 'gap' ? 1 - ease((1 - W.flash) * 1.6) : 1; g.save(); g.translate(...C); g.scale(e, 1); g.globalAlpha = out; g.drawImage(pic('mos' + W.mos.id, S, S, g => mosaicOf(g, W.mos), 1), -S / 2, -S / 2, S, S); g.restore(); g.beginPath(); g.moveTo(C[0], C[1] - S / 2); g.lineTo(C[0], C[1] + S / 2); g.setLineDash([8, 7]); line(g, 3, 'rgba(255,246,220,.85)'); g.setLineDash([]); if (W.flash > 0 && W.phase === 'gap') { rr(g, C[0] - S / 2, C[1] - S / 2, S, S, 3); line(g, 8 * W.flash, W.ans > 0 ? '#7fd08a' : '#e2583c'); } }
        else for (let k = 0; k < 16; k++) {
          const [x, y] = W.cell(k), on = W.phase === 'stone' && k === W.seq[W.i] && W.t > .06, n = W.got.indexOf(k), end = W.phase === 'end' && W.seq.includes(k); put(g, stone(k % 3), x, y);
          if (on) { put(g, lit(), x, y); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 86, '#ffcf5e', .6); g.globalCompositeOperation = 'source-over'; }
          if (n >= 0 || end) { const s = W.seq.indexOf(k), bad = n >= 0 && s !== n; rim(g, x, y); g.globalAlpha = .84; g.fillStyle = bad ? '#d8583c' : n >= 0 ? '#4c9f5a' : '#d9a441'; g.fill(); g.globalAlpha = 1; rim(g, x, y); line(g, 3); text(g, String((bad || n < 0 ? s : n) + 1 || '×'), x, y, 30, '#fff8e4', { edge: 5 }); }
        }
      P.light(g, now); if (W.phase === 'stone' && W.t > .06 && api.night) put(g, lit(), ...W.cell(W.seq[W.i])); if (m && W.phase === 'judge') { const q = clamp(1 - W.t / W.limit, 0, 1); rr(g, 65, 566, 300, 12, 6); g.fillStyle = 'rgba(30,18,12,.65)'; g.fill(); rr(g, 67 + 296 * (1 - q), 568, 296 * q, 8, 4); g.fillStyle = q < .3 ? '#ff7a4a' : '#ffcf5c'; g.fill(); } if (W.phase === 'judge' || W.phase === 'gap' || W.phase === 'stone') W.B.forEach(b => button(g, { ...b, on: W.phase === 'judge' })); bits.draw(g, dt); }
  };
};
