// The small life of the city: cats that sleep on roofs, doves that now and then fly over to another roof of their own block. [kind, x, y, half width and height of its round, or how it is turned], in points of the city.
import { at } from './city.js';
const U = 430 / 1440, q = (k, c, r, x, y, a, b) => { const p = at(c, r, x, y); return [k, p[0] * U, p[1] * U, a, b]; };
export const LIFE = [
  q('cat', 3, 0, 700, 300, .3), q('dove', 3, 0, 370, 560, 26, 58), q('cat', 1, 0, 790, 800, -.4), q('dove', 0, 1, 760, 500, 30, 76), q('dove', 2, 1, 512, 480, 34, 40),
  q('cat', 0, 2, 512, 512, .5), q('dove', 0, 2, 512, 500, 52, 50), q('dove', 1, 2, 250, 540, 34, 72), q('cat', 3, 2, 420, 600, 1.57), q('dove', 3, 2, 540, 520, 44, 46), q('dove', 1, 3, 512, 480, 30, 34), q('cat', 3, 3, 520, 450, .2), q('cat', 2, 3, 790, 250, 0),
  q('cat', 1, 4, 290, 740, -.3), q('dove', 1, 4, 720, 250, 30, 24), q('dove', 3, 4, 160, 480, 26, 78), q('cat', 0, 5, 780, 290, .2), q('dove', 0, 5, 790, 230, 24, 20), q('dove', 2, 5, 225, 492, 28, 77), q('cat', 2, 5, 800, 780, .4), q('dove', 3, 5, 512, 480, 30, 30)
];
