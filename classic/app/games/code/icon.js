// The small picture on the front page.
import { lighthouse } from '../../engines/paint/1/scene.js';
import { glow } from '../../engines/paint/1/play.js';
export default ['port', (g, n, S) => { lighthouse(g, 0, 50, 98, n); g.fillStyle = 'rgba(255,222,120,.62)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -34); g.lineTo(s * 70, -52); g.lineTo(s * 70, -14); g.closePath(); g.fill(); } glow(g, 0, -34, 30, '#ffe08a', .9); }];
