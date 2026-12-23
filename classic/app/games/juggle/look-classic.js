// The classic look: numbered marbles on a calm board. The same rules, the same round.
import { pal, tint, lines, pane, marble, board, keep, plate, label } from '../../engines/calm/1/calm.js';
import { put, text, PAINTS } from '../../engines/paint/1/play.js';
export default (api, W) => {
  const { bits } = api, back = board((g, X, P) => { pane(g, 14, 176, 402, 656, 24, tint('#6c9bd0', .13)); lines(g, 14, 176, 416, 832, 50); }), ball = c => keep('ball' + c, 104, 148, g => marble(g, 0, -18, 41, PAINTS[c]));
  return {
    back, on: { spark({ b }) { bits.add(b.x, b.y - 20, 7, { v: 90, r: 2.6, star: 1, life: .7, col: ['#ffe28a', '#fff'] }); } },
    draw(g, _, now, dt) {
      for (const b of W.B) put(g, ball(b.c), b.x, b.y + (api.calm ? 0 : Math.sin(now / 700 + b.ph) * 3), 1 + b.pop * .1, api.calm ? 0 : Math.sin(now / 900 + b.ph) * .03);
      for (const b of W.B) if (b.on > 0) { g.globalAlpha = b.on; plate(g, b.x, b.Y - 28, 25, b.done < 0 ? '#e2583c' : b.done ? '#4f9a5a' : pal().surf); text(g, String(b.v), b.x, b.Y - 28, 29, pal().ink); g.globalAlpha = 1; }
      if (W.phase === 'tap') label(g, 215, 700, 214, 54, W.down ? '#8a3d6a' : '#2f6f7a', W.down ? api.word('bigToSmall') : api.word('smallToBig')); bits.draw(g, dt);
    }
  };
};
