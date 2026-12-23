// coast/1: one painted place by day and by night. The night is the same painting, regraded once, with two lanterns set down in it.
import { load, sheetOf, ART_X, ART_W } from './base.js';
function grade(img, color) {
  const c = sheetOf(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
  return c;
}
function dusk(img, lamp, D) {
  const c = sheetOf(img.width, img.height), g = c.getContext('2d'), q = img.width / ART_W, X = x => (x - ART_X) * q, m = sheetOf(img.width >> 2, img.height >> 2), l = m.getContext('2d');
  const sky = l.createLinearGradient(0, 0, 0, m.height); D.sky.forEach((v, i) => sky.addColorStop(i / 2, v)); l.fillStyle = sky; l.fillRect(0, 0, m.width, m.height); l.globalCompositeOperation = 'lighter';
  for (const [x, y] of D.at) { const u = X(x) / 4, v = (y - 44) * q / 4, r = D.r * q / 4, a = l.createRadialGradient(u, v, 0, u, v, r); const K = D.k || 1; a.addColorStop(0, `rgba(255,190,104,${.95 * K})`); a.addColorStop(.18, `rgba(255,176,92,${.62 * K})`); a.addColorStop(.5, `rgba(236,146,80,${.24 * K})`); a.addColorStop(1, 'rgba(210,120,70,0)'); l.fillStyle = a; l.fillRect(0, 0, m.width, m.height); }
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
  for (const [x, y] of D.at) { const w = 32 * q, h = w * lamp.height / lamp.width; g.fillStyle = 'rgba(6,10,20,.35)'; g.beginPath(); g.ellipse(X(x) + 3 * q, y * q - 2 * q, 15 * q, 5 * q, 0, 0, 7); g.fill(); g.drawImage(lamp, X(x) - w / 2, y * q - h, w, h); const v = y * q - h * .74, a = g.createRadialGradient(X(x), v, 0, X(x), v, 46 * q); a.addColorStop(0, 'rgba(255,214,130,.55)'); a.addColorStop(.35, 'rgba(255,186,96,.2)'); a.addColorStop(1, 'rgba(255,170,80,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = a; g.fillRect(X(x) - 50 * q, v - 50 * q, 100 * q, 100 * q); g.globalCompositeOperation = 'source-over'; }
  return c;
}
/** the pictures of one puzzle: art/bg, art/sheet and, by the sea, art/water. `parts` says where each piece sits (none: the puzzle draws its own), `dusk` where the lanterns stand */
/** `board(g, night, picture, unit)` draws the playing board on the painting once. With no `dusk` the night is a painting of its own, art/bg-n */
export const scenery = ({ parts, dusk: D, sea = false, board }) => ({
  async pack(S, n) { const [bg, sheet, lamp, wet] = await Promise.all([load(n && !D ? 'art/bg-n.webp' : 'art/bg.webp'), parts ? load('art/sheet.webp') : null, n && D ? load(new URL('./lantern.webp', import.meta.url).href) : null, sea ? load('art/water.webp') : null]); return { bg: board ? onto(bg, n, board) : n && D ? dusk(bg, lamp, D) : bg, sheet, dim: n && sheet ? grade(sheet, '#a9b4d6') : sheet, sea: wet, map: parts }; },
  /** bring the pictures before they are asked for */
  warm(n) { for (const f of [n && !D ? 'art/bg-n.webp' : 'art/bg.webp', ...(parts ? ['art/sheet.webp'] : []), ...(sea ? ['art/water.webp'] : []), ...(n && D ? [new URL('./lantern.webp', import.meta.url).href] : [])]) load(f).catch(() => {}); }
});

function onto(bg, n, board) { const W = Math.max(1240, bg.width), H = Math.round(bg.height * W / bg.width), c = sheetOf(W, H), g = c.getContext('2d'), q = W / ART_W; g.drawImage(bg, 0, 0, W, H); g.setTransform(q, 0, 0, q, -ART_X * q, 0); board(g, n, bg, bg.width / ART_W); return c; }
