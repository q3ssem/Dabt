// paint/1: a painted sticker as a game's small picture, on a plain ground of one colour.
import { wash, glow } from './kit.js';
/** src: the sticker; tint: the ground; o: size, place and turn */
export const badge = async (src, tint, { s = 84, x = 0, y = 0, r = 0 } = {}) => {
  const p = new Image(); p.src = src; await p.decode();
  return ['house', (g, n) => { g.fillStyle = wash(g, tint, -70, -54, 140, 110, .8); g.fillRect(-70, -54, 140, 110); glow(g, x, y, 66, '#fff0c8', .34); const k = s / Math.max(p.width, p.height), w = p.width * k, h = p.height * k; g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = 'rgba(28,14,10,.4)'; g.shadowBlur = 7; g.shadowOffsetY = 5; g.imageSmoothingQuality = 'high'; g.drawImage(p, -w / 2, -h / 2, w, h); g.restore(); }];
};
/** a view of a game's own painted ground with pieces of it: bg: [picture, the point of it (in its own pixels) that stands in the middle, pixels to a point]; lit: it has lamps of its own; list: [picture, x, y, width, turn, the red in this colour, the part of the picture that is wanted] */
export const view = async (base, bg, list, lit) => {
  const get = async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, base).href; await i.decode(); return i; }, B = bg && await get(bg[0]), L = await Promise.all(list.map(async q => [await get(q[0]), ...q.slice(1)])), { tint } = await import('../../hand/1.js');
  return ['house', (g, n) => { const l = g.createLinearGradient(0, -56, 0, 40), c = (n ? ['#26356f', '#8f7fae'] : ['#5fb4c6', '#fbe3b4']); l.addColorStop(0, c[0]); l.addColorStop(1, c[1]); g.fillStyle = l; g.fillRect(-70, -54, 140, 110); g.imageSmoothingQuality = 'high'; if (B) { const k = 1 / bg[3]; g.drawImage(B, -bg[1] * k, -bg[2] * k, B.width * k, B.height * k); } if (n && !lit) { g.fillStyle = 'rgba(30,36,92,.42)'; g.fillRect(-70, -54, 140, 110); } for (const [i, x, y, w, r = 0, c, q = [0, 0, i.width, i.height]] of L) { const h = w * q[3] / q[2]; g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = 'rgba(28,14,10,.45)'; g.shadowBlur = 6; g.shadowOffsetY = 4; g.drawImage(c ? tint(i, c) : i, ...q, -w / 2, -h / 2, w, h); g.restore(); } }];
};
