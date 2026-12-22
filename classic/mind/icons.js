import { sheet } from './kit.js';
import { sky, sea, row } from './scene.js';
export function icon(c, id, n) { const g = c.getContext('2d'); g.scale(2, 2); }
export function band(c, w, n) { const g = c.getContext('2d'), k = c.width / 600; g.scale(k, k); const X = { L: 0, R: 600, T: -60, B: 400, n }; sky(g, X, 80); sea(g, X, 80, 300); }
