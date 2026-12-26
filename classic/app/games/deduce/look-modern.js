// The rule detective: a strongbox lights green for some tiles and red for others. Try, think, then sort new ones.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { pic, put, tick, text, lifted, place, line, glow, shade, shape as flat, PAINTS } from '../../engines/paint/1/play.js';
import { art, ground, board, button, sprite } from '../../engines/hand/1.js';
import { props, piece, shape } from '../../engines/props/1.js';
import { BOX } from './rules.js';
const A = await art('bg', 'box', 'door', 'lamp'); await props('tile', 'shelf', 'shapes');
/* a painted shape has only a thin line of its own colour: a dark edge goes under it, so that every colour stands clear of every ground */
const edged = (g, k, x, y, s, c, r = 0, w = 1.8) => { for (let i = 0; i < 8; i++) shape(g, k, x + Math.cos(i * Math.PI / 4) * w, y + Math.sin(i * Math.PI / 4) * w, s, '#24140c', 0, r); shape(g, k, x, y, s, c, 0, r); };
const SH = ['circle', 'square', 'tri', 'star'];
/* the painted strongbox at .44 of its picture; the places on it are measured in the picture and counted from its middle on the stage: the mouth, the two lamps, the cream disc */
const K = .44, at0 = (x, y) => [(x - 352) * K, y * K - 156], MOUTH = [...at0(169, 361), 376 * K, 108 * K], LAMPS = [at0(184, 271), at0(527, 271)], ASK = at0(356, 263);
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); shade(g, 215, 404, 176, 14, .55); piece(g, 'shelf', 215, 386, 356, 22); shade(g, 215, 379, 134, 7, .6); }, { lamps: () => [[215, 250, 260, .9], [215, 700, 300, .8]] });
  const vault = g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.box, -352 * K, -156, 704 * K, 664 * K); text(g, api.word('ask'), ASK[0], ASK[1], 24, '#3a281e'); };
  /* the shutter keeps its ends, its boards are drawn out to the width of the mouth */
  const shut = () => pic('shut', MOUTH[2] + 4, MOUTH[3] + 6, g => { g.imageSmoothingQuality = 'high'; const w = MOUTH[2] + 2, h = MOUTH[3] + 4, k = h / 125; for (const [x, q, X, Q] of [[10, 26, -w / 2, 26 * k], [36, 150, -w / 2 + 26 * k - .3, w - 100 * k + .6], [186, 84, w / 2 - 74 * k - .3, 74 * k + .3]]) g.drawImage(A.door, x, 38, q, 125, X, -h / 2, Q, h); }, 1);
  const tile = t => pic('dt' + W.key(t), 78, 84, g => { g.fillStyle = 'rgba(28,14,10,.42)'; g.beginPath(); g.roundRect(-32, -27, 66, 64, 10); g.fill(); piece(g, 'tile', 0, 0, 68, 68); g.beginPath(); g.roundRect(-33.4, -33.4, 66.8, 66.8, 11); line(g, 2);
    for (const [x, y, s] of t.n === 1 ? [[0, 0, 19]] : t.n === 2 ? [[-14, 0, 12.5], [14, 0, 12.5]] : [[0, -12, 11], [-14, 12, 11], [14, 12, 11]]) { edged(g, SH[t.s], x, y, s, PAINTS[t.c]); if (t.o) flat(g, SH[t.s], x, y + (t.s === 2 ? s * .08 : 0), s * (t.s > 1 ? .5 : .58), '#fbecca', 1.6); } }, 1);
  return {
    on: {
      spark({ at, i }) { bits.add(...at(i), 7, { v: 100, r: 2.8, star: 1, life: .9, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      const sx = api.calm ? 0 : Math.sin(now / 24) * 4 * W.shake, [mx, my, mw, mh] = MOUTH;
      g.save(); g.translate(BOX[0] + sx, BOX[1]); put(g, pic('vault', 312, 312, vault, 1), 0, 0);
      /* the mouth is lower than a tile: the tile goes in small, and the shutter slides aside for it */
      g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip(); if (W.eat) { const q = W.eat.t; put(g, tile(W.eat.p), 0, my + mh / 2 + q * 8, .66 - q * .24, 0, 1 - q); } put(g, shut(), mx + mw / 2 - W.slot.v * (mw - 10), my + mh / 2); const l = g.createLinearGradient(0, my, 0, my + 12); l.addColorStop(0, 'rgba(14,6,4,.6)'); l.addColorStop(1, 'rgba(14,6,4,0)'); g.fillStyle = l; g.fillRect(mx, my, mw, 12); g.restore();
      for (const [[x, y], c, G, on] of [[LAMPS[1], '#37b85e', '#58d07a', W.lampC > 0], [LAMPS[0], '#e2402a', '#ff5a3c', W.lampC < 0]]) { const v = on ? Math.min(1, W.lampOn) : 0; put(g, sprite('dlamp', A.lamp, 46, 46, c), x, y); if (v < 1) { g.beginPath(); g.arc(x, y, 18.6, 0, 7); g.fillStyle = `rgba(20,10,8,${.62 * (1 - v)})`; g.fill(); } if (v > .05) { g.globalCompositeOperation = 'lighter'; glow(g, x, y, 80, G, Math.min(1, v * 1.2)); g.globalCompositeOperation = 'source-over'; } }
      g.restore();
      for (const [x, c] of [[312, '#3f9a55'], [118, '#c4472f']]) board(g, x, 473, 194, 78, c);
      for (const p of W.tried) put(g, tile(p), p.x, p.y, .62);
      if (W.phase === 'try') for (const p of W.pool) if (!p.used && p !== W.hand) put(g, tile(p), p.x, p.y, 1, p.r);
      if (W.phase !== 'try') W.test.forEach((t, i) => { const [x, y] = W.at(i); g.beginPath(); g.roundRect(x - 45, y - 40, 92, 90, 13); g.fillStyle = 'rgba(24,12,8,.4)'; g.fill(); g.beginPath(); g.roundRect(x - 46, y - 45, 92, 90, 13); g.fillStyle = t.a === null ? '#6b4a34' : t.a ? '#3f9a55' : '#c4472f'; g.fill(); g.save(); g.clip(); g.globalCompositeOperation = 'soft-light'; g.drawImage(A.bg, 300 + i * 40, 1750, 368, 360, x - 46, y - 45, 92, 90); g.restore(); g.beginPath(); g.roundRect(x - 46, y - 45, 92, 90, 13); line(g, 2.8); put(g, tile(t), x, y + 1, 1 + Math.sin(t.f * Math.PI) * .07); if (W.phase === 'end') tick(g, x + 34, y - 34, 12, t.good); });
      P.light(g, now); if (W.phase !== 'end') button(g, W.btn); else { board(g, 215, 826, 384, 52, '#2f6f7a'); text(g, W.ans, 215, 826, 20, '#fff8e4', { edge: 3 }); }
      if (W.hand) lifted(g, W.hand, () => put(g, tile(W.hand), W.hand.x, W.hand.y, 1.12, W.hand.r)); bits.draw(g, dt);
    }
  };
};
