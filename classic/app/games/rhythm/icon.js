// The small picture on the front page.
import { wash, line, disc } from '../../engines/paint/1/play.js';
import { thing } from '../../engines/paint/1/things.js';
export default ['port', (g, n, S) => { S(g, -14, 10, .84, g => { g.beginPath(); g.moveTo(-48, -14); g.lineTo(-37, 40); g.quadraticCurveTo(0, 54, 37, 40); g.lineTo(48, -14); g.closePath(); g.fillStyle = wash(g, '#b5493a', -48, -14, 96, 66); g.fill(); line(g, 2.8); g.beginPath(); for (let i = -4; i < 4; i++) { g.moveTo(i * 12, -6); g.lineTo(i * 9 + 4, 42); g.lineTo(i * 12 + 12, -6); } line(g, 2, '#f1dfb4'); disc(g, 0, -16, 50, 21, '#8a5432', 2.8); disc(g, 0, -18, 42, 16, '#f3e2bd', 2); }); thing(g, { k: 'bell' }, 42, -14, 46, .2); }];
