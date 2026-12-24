// coast/1: one painted place by day and by night, each a painting of its own.
import { load, sheetOf, ART_X, ART_W } from './base.js';
function grade(img, color) {
  const c = sheetOf(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
  return c;
}
/** the pictures of one puzzle: art/bg, art/sheet and, by the sea, art/water. `parts` says where each piece sits (none: the puzzle draws its own) */
/** `board(g, night, picture, unit)` draws the playing board on the painting once. */
export const scenery = ({ parts, sea = false, board }) => ({
  async pack(S, n) { const [bg, sheet, wet] = await Promise.all([load(n ? 'art/bg-n.webp' : 'art/bg.webp'), parts ? load('art/sheet.webp') : null, sea ? load('art/water.webp') : null]); return { bg: board ? onto(bg, n, board) : bg, sheet, dim: n && sheet ? grade(sheet, '#a9b4d6') : sheet, sea: wet, map: parts }; },
  /** bring the pictures before they are asked for */
  warm(n) { for (const f of [n ? 'art/bg-n.webp' : 'art/bg.webp', ...(parts ? ['art/sheet.webp'] : []), ...(sea ? ['art/water.webp'] : [])]) load(f).catch(() => {}); }
});

function onto(bg, n, board) { const W = Math.max(1240, bg.width), H = Math.round(bg.height * W / bg.width), c = sheetOf(W, H), g = c.getContext('2d'), q = W / ART_W; g.drawImage(bg, 0, 0, W, H); g.setTransform(q, 0, 0, q, -ART_X * q, 0); board(g, n, bg, bg.width / ART_W); return c; }
