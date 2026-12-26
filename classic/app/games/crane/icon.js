// The small picture on the front page: the crane brings a container to the stack.
const A = {}; await Promise.all(['bg', 'box', 'cart', 'grab'].map(async n => { const i = new Image(); i.src = new URL(`./art/${n}.webp`, import.meta.url).href; await i.decode(); A[n] = i; }));
import { sky } from '../../engines/paint/1/scene.js';
import { line } from '../../engines/paint/1/play.js';
import { tint } from '../../engines/hand/1.js';
const HUE = {}, hue = c => HUE[c] ||= tint(A.box, c);
export default ['port', (g, n) => { sky(g, { L: -70, R: 70, T: -54, B: 60, n }, 4, { sun: [-46, -22, 9], clouds: 0 }); g.imageSmoothingQuality = 'high'; g.drawImage(A.bg, 200, 1130, 1000, 814, -70, -54, 140, 114); g.drawImage(A.bg, 200, 797, 1000, 50, -70, -46, 140, 10); const b = (x, y, c) => { g.drawImage(hue(c), 9, 2, 323, 145, x, y, 46, 22); g.beginPath(); g.rect(x, y, 46, 22); line(g, 1.7); }; b(-60, 30, '#c8452e'); b(-60, 8, '#e0a63c'); b(12, 30, '#4c8f5a'); g.beginPath(); g.moveTo(-1, -40); g.lineTo(-1, -26); g.moveTo(11, -40); g.lineTo(11, -26); line(g, 2); g.drawImage(A.cart, 48, 58, 162, 62, -15, -53, 40, 15.3); b(-18, -21, '#3a73ad'); g.drawImage(A.grab, 7, 3, 305, 104, -21, -28, 52, 16); }];
