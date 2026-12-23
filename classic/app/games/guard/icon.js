// The small picture on the front page.
import { motor } from '../../engines/paint/1/scene.js';
import { wood } from '../../engines/paint/1/kit.js';
import { rr, line } from '../../engines/paint/1/play.js';
export default ['street', (g, n, S) => { S(g, 6, 40, .72, g => motor(g, 'car', '#3a73ad')); wood(g, -56, -6, 13, 52, '#6d4429', { r: 2 }); S(g, -48, 6, 1, g => { rr(g, -4, -6, 112, 12, 5); g.fillStyle = '#fbf0d6'; g.fill(); g.save(); g.clip(); g.fillStyle = '#c8452e'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(8 + i * 28, 7); g.lineTo(14 + i * 28, -7); g.lineTo(27 + i * 28, -7); g.lineTo(21 + i * 28, 7); g.fill(); } g.restore(); rr(g, -4, -6, 112, 12, 5); line(g, 2.2); }, -.3); }];
