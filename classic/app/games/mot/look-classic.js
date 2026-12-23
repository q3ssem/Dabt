// The classic look: marbles on a calm board. The same rules, the same round.
import { pal, tint, lines, pane, marble, board, keep, press, fade, rr, line } from '../../engines/calm/1/calm.js';
import { put } from '../../engines/paint/1/play.js';
const HOT = '#e0a020', PLAIN = '#5560a8';
export default (api, W) => {
  const { bits } = api, back = board((g, X, P) => { pane(g, 14, 196, 402, 580, 24, tint('#6c9bd0', .13)); lines(g, 14, 196, 416, 776, 50); }), ball = lit => keep('ball' + lit, 100, 116, g => marble(g, 0, -2, 29, lit ? HOT : PLAIN));
  return {
    body: { r: 58, tall: 1 }, back,
    on: { knock({ x, y }) { bits.add(x, y + 26 * W.small, 5, { v: 70, r: 2.2, g: 160, life: .45, col: ['#f2fffb', '#bfeee6'] }); }, right(l) { for (const b of l) bits.add(b.x, b.y - 10, 9, { v: 90, r: 2.8, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); } },
    draw(g, W, now, dt) {
      const { boats: B, phase, small: z } = W;
      for (const b of B.slice().sort((a, b) => a.y - b.y)) { const lit = (phase === 'show' || phase === 'end') && b.hot; if (b.pick || lit) { const bad = phase === 'end' && b.pick && !b.hot, c = phase === 'end' ? bad ? '#e2583c' : '#4caf6a' : HOT; g.beginPath(); g.arc(b.x, b.y, 38 * z, 0, 7); g.fillStyle = fade(c, .22); g.fill(); line(g, 3.4, c); } put(g, ball(lit ? 1 : 0), b.x, b.y, (1 + b.pop * .1) * z, 0); }
      if (W.fog && phase === 'go') { g.save(); g.beginPath(); g.rect(-60, 196, 560, 576); g.clip(); rr(g, W.fog.x - 62, 190, 124, 590, 0); g.fillStyle = fade(pal().surf, .96); g.fill(); line(g, 2, pal().edge); g.restore(); }
      if (phase === 'pick') press(g, { ...W.done, t: W.picked < W.k ? api.word('left', W.picked, W.k) : api.word('done') }); bits.draw(g, dt);
    }
  };
};
