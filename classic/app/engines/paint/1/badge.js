// paint/1: a painted sticker as a game's small picture, on a plain ground of one colour.
import { wash, glow } from './kit.js';
/** src: the sticker; tint: the ground; o: size, place and turn */
export const badge = async (src, tint, { s = 84, x = 0, y = 0, r = 0 } = {}) => {
  const p = new Image(); p.src = src; await p.decode();
  return ['house', (g, n) => { g.fillStyle = wash(g, tint, -70, -54, 140, 110, .8); g.fillRect(-70, -54, 140, 110); glow(g, x, y, 66, '#fff0c8', .34); const k = s / Math.max(p.width, p.height), w = p.width * k, h = p.height * k; g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = 'rgba(28,14,10,.4)'; g.shadowBlur = 7; g.shadowOffsetY = 5; g.imageSmoothingQuality = 'high'; g.drawImage(p, -w / 2, -h / 2, w, h); g.restore(); }];
};
