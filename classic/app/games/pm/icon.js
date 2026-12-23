// The small picture on the front page.
import { wood } from '../../engines/paint/1/kit.js';
import { wash, line, knob, disc } from '../../engines/paint/1/play.js';
const BR = '#d9a441';
export default ['house', (g, n, S) => { g.fillStyle = '#e6d3a8'; g.fillRect(-70, -54, 140, 88); wood(g, -72, 34, 144, 24, '#7d4c2e', { r: 0, up: false }); S(g, -20, 34, 1.1, g => { g.beginPath(); g.moveTo(-26, 0); g.bezierCurveTo(-42, -32, -26, -48, 0, -48); g.bezierCurveTo(26, -48, 42, -32, 26, 0); g.closePath(); g.fillStyle = wash(g, '#c4523a', -34, -48, 68, 48); g.fill(); line(g, 2.6); g.beginPath(); g.moveTo(28, -22); g.lineTo(46, -38); line(g, 8); line(g, 4, '#c4523a'); g.beginPath(); g.arc(0, -46, 22, Math.PI + .3, -.3); line(g, 5); knob(g, 0, -50, 4.5); }); disc(g, 44, -24, 18, 18, BR, 2.4); disc(g, 44, -24, 13, 13, '#fbf0d6', 1.6); g.beginPath(); g.moveTo(44, -33); g.lineTo(44, -24); g.lineTo(51, -20); line(g, 2.2); }];
