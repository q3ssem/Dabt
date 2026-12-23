// The small picture on the front page.
import { wood } from '../../engines/paint/1/kit.js';
import { line } from '../../engines/paint/1/play.js';
import { crate } from '../../engines/paint/1/scene.js';
export default ['port', (g, n, S) => { wood(g, -70, -46, 140, 10, '#7f929b', { r: 1, up: false }); wood(g, -14, -50, 34, 15, '#e0a63c', { r: 3, up: false }); g.beginPath(); g.moveTo(-4, -36); g.lineTo(-4, -16); g.moveTo(10, -36); g.lineTo(10, -16); line(g, 2); crate(g, -19, -16, 44, 22, '#3a73ad', 1); crate(g, -56, 28, 44, 22, '#c8452e', 1); crate(g, -56, 6, 44, 22, '#e0a63c', 1); crate(g, 14, 28, 44, 22, '#4c8f5a', 1); }];
