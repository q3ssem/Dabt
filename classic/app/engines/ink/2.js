// ink/2: painted games. The pieces are cut from one sheet, and a day and a night ground are drawn in the same units as the board.
import { art, loader, gone } from '../lab/4/art.js';
export { art };
/** brings pieces.webp and the ground of the hour: bg_day.webp or bg_night.webp. MAP: name → [x, y, width, height] */
export const load = MAP => loader(MAP, [], ['bg']);

const NIGHT = '16,20,66',
  SHADE = '30,14,6';
const washed = new Map(),
  woven = new Map();
gone.add(() => { washed.clear(); woven.clear(); });

/** a piece washed with one colour (red,green,blue): the night over it, or its own shadow */
export const tint = (name, strength, colour) => {
  const id = name + strength + colour;
  let copy = washed.get(id);
  if (!copy) {
    const piece = art[name];
    copy = document.createElement('canvas');
    copy.width = piece.width;
    copy.height = piece.height;
    const h = copy.getContext('2d');
    h.drawImage(piece, 0, 0);
    h.globalCompositeOperation = 'source-atop';
    h.fillStyle = `rgba(${colour},${strength})`;
    h.fillRect(0, 0, copy.width, copy.height);
    washed.set(id, copy);
  }
  return copy;
};

/** draws a piece by its middle. w or h null: as its own shape asks. r: turned, a: seen through, night: how dark, lift: how far its shadow falls */
export const pic = (g, name, x, y, w, h = null, { r = 0, a = 1, night = 0, lift = 0 } = {}) => {
  const piece = art[name];
  h ??= (w * piece.height) / piece.width;
  w ??= (h * piece.width) / piece.height;
  const set = (image, X, Y, alpha) => {
    g.save();
    g.globalAlpha *= alpha;
    g.translate(X, Y);
    if (r) g.rotate(r);
    g.drawImage(image, -w / 2, -h / 2, w, h);
    g.restore();
  };
  if (lift) set(tint(name, 1, SHADE), x + lift * 0.6, y + lift, 0.34 * a);
  set(night ? tint(name, night, NIGHT) : piece, x, y, a);
};

/** the ground: 430 by 932, and its mirror beyond that on a wide or a tall glass. b: what is seen, { x, y, w, h } */
export const ground = (g, b, night) => {
  const image = art[night ? 'bg_night' : 'bg_day'],
    W = 430,
    H = 932;
  for (let u = Math.floor(b.x / W); u * W < b.x + b.w; u++)
    for (let v = Math.floor(b.y / H); v * H < b.y + b.h; v++) {
      const flipX = u & 1,
        flipY = v & 1;
      g.save();
      g.translate((u + (flipX ? 1 : 0)) * W, (v + (flipY ? 1 : 0)) * H);
      g.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      g.drawImage(image, 0, 0, W + 0.4, H + 0.4);
      g.restore();
    }
};

/** makes ready to fill with a painted stuff that repeats every `size` units */
export const weave = (g, name, size, night = 0) => {
  const id = name + size + night;
  let pattern = woven.get(id);
  if (!pattern) {
    const image = night ? tint(name, night, NIGHT) : art[name];
    pattern = g.createPattern(image, 'repeat');
    pattern.setTransform(new DOMMatrix().scale(size / image.width));
    woven.set(id, pattern);
  }
  g.fillStyle = pattern;
};
