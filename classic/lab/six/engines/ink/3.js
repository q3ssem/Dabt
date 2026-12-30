// ink/3: small helpers of the painted boards: a frame that stretches in its middle only, and a rope of light round a thing.
import { art, tint } from './2.js';
const NIGHT = '16,20,66';
/** draws a piece w by h; its corners (c of its own points) keep their size as k points, and the middle stretches */
export const slice = (g, name, x, y, w, h, c, k, { night = 0, a = 1 } = {}) => {
  const i = night ? tint(name, night, NIGHT) : art[name], C = c * 3, W = i.width, H = i.height, X = [0, C, W - C, W], Y = [0, C, H - C, H], U = [x, x + k, x + w - k, x + w], V = [y, y + k, y + h - k, y + h];
  g.save(); g.globalAlpha *= a; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) g.drawImage(i, X[q], Y[r], X[q + 1] - X[q], Y[r + 1] - Y[r], U[q] - .25, V[r] - .25, U[q + 1] - U[q] + .5, V[r + 1] - V[r] + .5); g.restore();
};
export const halo = (g, x, y, w, h, { c = '#ffd84d', r = 12, a = 1, w: t = 4 } = {}) => { g.save(); g.globalAlpha *= a; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.lineWidth = t + 3; g.strokeStyle = '#3a281e'; g.stroke(); g.lineWidth = t; g.strokeStyle = c; g.stroke(); g.restore(); };
export const wait = t => new Promise(r => setTimeout(r, t));

/** the wheels of a car seen from its side, turned by the way it has gone. at: [[x, y, r]…] as parts of its picture (gen/wheels.py); call it where the car stands in the middle of the canvas */
export const wheels = (g, name, at, w, h, gone, dark = 0) => {
  const i = art[name], W = i.width, H = i.height;
  for (const [x, y, r] of at) {
    const R = r * w * 0.94, q = r * W * 0.94;
    g.save(); g.translate((x - 0.5) * w, (y - 0.5) * h); g.rotate((gone / (r * w)) * 0.45); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip();
    g.drawImage(i, x * W - q, y * H - q, q * 2, q * 2, -R, -R, R * 2, R * 2); if (dark) { g.fillStyle = `rgba(20,22,62,${dark})`; g.fillRect(-R, -R, R * 2, R * 2); } g.restore();
  }
};
