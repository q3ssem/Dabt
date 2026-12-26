// The old quay, in plain shapes until its painting comes. A trial of the way a stage goes, not a page of the story.
import { walkTo, loadCrew } from '../crew/crew.js';
const box = (g, x, y, w, h, r, c, o = '#3a2414', l = 3) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); if (l) { g.strokeStyle = o; g.lineWidth = l; g.stroke(); } };
const SKY = ['#ffe9c4', '#a9dfe2', '#0a1a28', '#1e4654'];
/** the handle of the wheel, lying down, its middle at zero */
const handle = g => { g.lineCap = 'round'; g.strokeStyle = '#4a2d12'; g.lineWidth = 11; g.beginPath(); g.moveTo(-17, 8); g.lineTo(15, -8); g.stroke(); g.strokeStyle = '#c98a3c'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#8f9aa0'; g.strokeStyle = '#33393c'; g.lineWidth = 2.5; g.beginPath(); g.arc(17, -9, 7.5, 0, 7); g.fill(); g.stroke(); };
const person = (g, api, o, n) => { g.save(); g.translate(o.x, o.y); g.scale(o.face, 1); walkTo(g, n, o, api.t, api.size(o.y), api.calm); g.restore(); };
const DUO = { r: 0, n: 1 };
export default {
  load: () => loadCrew(['riwaa', 'nabdh']),
  name: 'الرصيف القديم', w: 1040, walk: [56, 990, 520, 690], from: [150, 610], gaze: 930,
  hello: [[DUO.r, 'البوابة هناك. لنرَ إن كانت تُفتح.'], [DUO.n, 'المكان ساكن أكثر من اللازم.']],
  changed: [[DUO.n, 'بيب! الماء نزل، والبوابة ترتفع.'], [DUO.r, 'الطريق مفتوح. هيا.']],
  items: { crank: { name: 'مقبض معدني', draw(g) { g.save(); g.translate(29, 30); g.scale(1.15, 1.15); handle(g); g.restore(); } } },
  spots: [
    { id: 'boat', box: [60, 400, 150, 90], stand: [170, 530], lines: [[[DUO.r, 'قارب مربوط من زمن. الحبل يبس عليه.']], [[DUO.n, 'لن يحملنا هذا.']]] },
    { id: 'mark', box: [262, 330, 84, 96], stand: [304, 530], lines: [[[DUO.r, 'خطوط على الجدار… أربعة. كل خط أعلى من الثاني.'], [DUO.n, 'كأن أحدًا كان يقيس الماء.']], [[DUO.r, 'أربعة خطوط للماء. سأتذكرها.']]] },
    { id: 'net', box: [392, 440, 118, 78], stand: [452, 548], take: 'crank', cover: 'net', found: [[DUO.n, 'بيب! تحت الشبك شيء يلمع.']], taken: [[DUO.r, 'مقبض معدني. من أي آلة سقط؟']], lines: [[[DUO.r, 'شبك قديم، ولا شيء غيره.']]] },
    { id: 'desk', box: [588, 384, 156, 134], stand: [664, 552], play: 'p01.0', needs: 'crank', lack: [[DUO.r, 'نموذج صغير للميناء، وفيه ماء حقيقي.'], [DUO.n, 'هنا ثقب. كان فيه مقبض.']], have: [[DUO.n, 'المقبض الذي وجدناه! اختاريه من الحقيبة.']], fits: [[DUO.r, 'دخل في مكانه. لنرَ ما الذي يحركه.']], after: [[DUO.r, 'النموذج يعمل، والبوابة تتبعه.']] },
    { id: 'gate', box: [856, 236, 150, 270], stand: [916, 532], exit: [932, 520], shut: [[DUO.r, 'بوابة حديد، ولا قفل فيها.'], [DUO.n, 'السلاسل تنزل تحت الأرض… إلى الطاولة تلك.']] }
  ],
  draw(g, api) {
    const n = api.night, s = api.state.s, t = api.calm ? 0 : api.t, X = api.cam - 60, W = api.wide + 120; api.open = (api.open ?? (s.done ? 1 : 0)) + ((s.done ? 1 : 0) - (api.open ?? 0)) * .018; const o = api.open;
    const q = g.createLinearGradient(0, -100, 0, 380); q.addColorStop(0, n ? SKY[2] : SKY[1]); q.addColorStop(1, n ? SKY[3] : SKY[0]); g.fillStyle = q; g.fillRect(X, -200, W, 700); g.fillStyle = n ? '#e8efe0' : '#fff6d8'; g.beginPath(); g.arc(api.cam + 90, 150, 30, 0, 7); g.fill();
    g.fillStyle = n ? '#14323d' : '#86b9b4'; g.beginPath(); const p = api.cam * .7; g.moveTo(p - 100, 360); for (let i = 0; i < 9; i++) g.quadraticCurveTo(p + i * 130 - 35, 270 + i * 53 % 60, p + i * 130 + 30, 350); g.lineTo(p + 1100, 420); g.lineTo(p - 100, 420); g.fill(); // the far hills
    const sea = 372 + o * 46; g.fillStyle = n ? '#0f3f4c' : '#4db9c4'; g.fillRect(X, sea, W, 300); g.strokeStyle = n ? '#2b7480' : '#a9ecea'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 30; i++) { const x = i * 41 + Math.sin(t + i) * 7, y = sea + 9 + i * 17 % 58; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.stroke(); }
    // the boat on the water, lower when the sea has gone down
    g.save(); g.translate(134, 432 + o * 34 + Math.sin(t * 1.3) * 3); g.rotate(Math.sin(t * .9) * .025); g.beginPath(); g.moveTo(-72, -14); g.quadraticCurveTo(-52, 32, 0, 32); g.quadraticCurveTo(54, 32, 76, -20); g.quadraticCurveTo(0, 0, -72, -14); g.fillStyle = n ? '#5b3a1f' : '#a8652f'; g.fill(); g.strokeStyle = '#3a2414'; g.lineWidth = 3.4; g.stroke(); g.beginPath(); g.moveTo(-60, 4); g.quadraticCurveTo(0, 17, 66, 0); g.stroke(); g.restore();
    // the wall with the four lines
    const wall = n ? '#3f4a4e' : '#c9b48c', dark = n ? '#2c3538' : '#ab9569'; g.fillStyle = wall; g.fillRect(232, 268, 640, 222); g.fillStyle = dark; for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) { const a = 236 + x * 66 + y % 2 * 32; if (a < 846) { g.beginPath(); g.roundRect(a, 274 + y * 44, 58, 3, 2); g.fill(); g.fillRect(a, 274 + y * 44, 3, 40); } } box(g, 224, 252, 656, 20, 5, n ? '#55625f' : '#dfcda4');
    g.strokeStyle = n ? '#9fd8d2' : '#1f7f8c'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); const y = 412 - i * 23; g.moveTo(274, y); g.quadraticCurveTo(289, y - 7, 304, y); g.quadraticCurveTo(319, y + 7, 334, y); g.stroke(); }
    // the gate and its chains
    box(g, 838, 214, 184, 286, 8, n ? '#4a5559' : '#b7a279'); g.save(); g.beginPath(); g.roundRect(862, 242, 136, 258, [60, 60, 0, 0]); g.clip(); const sky = g.createLinearGradient(0, 240, 0, 500); sky.addColorStop(0, n ? '#152c38' : '#8fcfd0'); sky.addColorStop(1, n ? '#31525a' : '#f0dba8'); g.fillStyle = sky; g.fillRect(862, 240, 136, 262); g.fillStyle = n ? '#5a4a33' : '#d6b478'; g.beginPath(); g.moveTo(900, 502); g.lineTo(922, 400); g.lineTo(940, 400); g.lineTo(966, 502); g.fill();
    g.translate(0, -o * 246); g.strokeStyle = '#20272a'; g.lineWidth = 11; g.beginPath(); for (let x = 878; x < 998; x += 26) { g.moveTo(x, 230); g.lineTo(x, 498); } for (const y of [300, 380, 460]) { g.moveTo(860, y); g.lineTo(1000, y); } g.stroke(); g.strokeStyle = n ? '#5f7077' : '#7e8d92'; g.lineWidth = 5; g.stroke(); g.restore(); g.strokeStyle = '#3a2414'; g.lineWidth = 4; g.beginPath(); g.roundRect(862, 242, 136, 258, [60, 60, 0, 0]); g.stroke();
    // the ground of planks
    g.fillStyle = n ? '#4a3826' : '#c4935a'; g.fillRect(X, 490, W, 300); g.fillStyle = n ? '#38291b' : '#8b5e32'; g.fillRect(X, 486, W, 9); g.strokeStyle = n ? '#2f2216' : '#9a6d3c'; g.lineWidth = 2.5; g.beginPath(); for (let i = 1; i < 6; i++) { const y = 495 + i * i * 4 + i * 26; g.moveTo(X, y); g.lineTo(X + W, y); } for (let i = Math.floor(X / 120) - 6; i < (X + W) / 120 + 6; i++) for (let r = 0; r < 6; r++) { const y0 = 495 + r * r * 4 + r * 26, r1 = r + 1, y1 = 495 + r1 * r1 * 4 + r1 * 26, x = i * 120 + r % 2 * 60; g.moveTo(x, y0); g.lineTo(x - 3, y1); } g.stroke();
    g.strokeStyle = n ? '#5f7077' : '#6b7a80'; g.lineWidth = 6; g.setLineDash([11, 6]); g.beginPath(); g.moveTo(744, 505); g.lineTo(862, 505); g.stroke(); g.setLineDash([]); // the chain leads the eye from the table to the gate
    // the net, and what lies under it
    const up = s.seen.net ? 1 : 0; g.save(); g.translate(450, 512); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, 4, 62, 10, 0, 0, 7); g.fill(); if (up && !s.seen['got-crank']) { g.save(); g.translate(18, -12); g.scale(1.25, 1.25); handle(g); g.restore(); } const N = new Path2D(up ? 'M-64 2Q-58 -56 -34 -50Q-14 -44 -10 2Z' : 'M-60 3Q-46 -46 -8 -44Q44 -44 60 3Z'); g.fillStyle = n ? '#7d7a5c' : '#d9cf9f'; g.fill(N); g.save(); g.clip(N); g.strokeStyle = n ? '#55523a' : '#a0915a'; g.lineWidth = 2.5; g.beginPath(); for (let i = -12; i < 14; i++) { g.moveTo(i * 13, 10); g.lineTo(i * 13 + 60, -66); g.moveTo(i * 13, 10); g.lineTo(i * 13 - 60, -66); } g.stroke(); g.restore(); g.strokeStyle = '#3a2414'; g.lineWidth = 3; g.stroke(N);
    if (!up && !api.calm) { const v = Math.max(0, Math.sin(api.t * 1.8)) ** 6; g.globalAlpha = v; g.fillStyle = '#fffbe0'; g.beginPath(); g.moveTo(36, -14); g.lineTo(39, -5); g.lineTo(48, -2); g.lineTo(39, 1); g.lineTo(36, 10); g.lineTo(33, 1); g.lineTo(24, -2); g.lineTo(33, -5); g.fill(); g.globalAlpha = 1; } g.restore();
    // the table and the small harbour on it
    g.save(); g.translate(666, 512); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, 6, 84, 11, 0, 0, 7); g.fill(); for (const x of [-66, 54]) box(g, x, -52, 13, 58, 3, n ? '#4f331b' : '#8d5a2b'); box(g, -78, -66, 156, 18, 5, n ? '#6b4726' : '#b67a40'); box(g, -58, -108, 116, 44, 6, n ? '#3b2715' : '#7c4f25'); box(g, -51, -103, 102, 33, 4, n ? '#11424f' : '#4db9c4', '#2b1a0c', 2); g.fillStyle = n ? '#8c7550' : '#eed7a4'; g.fillRect(-49, -101, 38, 17); g.fillStyle = n ? '#4c6a42' : '#94b571'; g.fillRect(14, -101, 35, 25); g.fillStyle = n ? '#857a68' : '#d6c6a6'; g.fillRect(-20, -88, 26, 16);
    g.fillStyle = '#22170d'; g.beginPath(); g.arc(66, -86, 7, 0, 7); g.fill(); if (s.seen['put-crank'] || s.done) { g.save(); g.translate(72, -88); g.rotate(s.done ? o * 5 : 0); handle(g); g.restore(); } g.restore();
    // what is near catches the light
    for (const p of this.spots) { if (!api.seen(p) || api.busy) continue; const c = api.close(p); if (c <= 0) continue; const x = p.box[0] + p.box[2] / 2, y = p.box[1] - 14 + Math.sin(api.t * 3) * 3; g.globalAlpha = c; g.fillStyle = '#ffd84d'; g.strokeStyle = '#5b3a0c'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }
    if (api.ring) { const r = api.ring; g.globalAlpha = 1 - r.t; g.strokeStyle = '#fff6da'; g.lineWidth = 4; g.beginPath(); g.ellipse(r.x, r.y, 14 + r.t * 24, 6 + r.t * 10, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    for (const [p, b] of [[api.A, 'riwaa'], [api.B, 'nabdh']].sort((a, b) => a[0].y - b[0].y)) person(g, api, p, b);
  }
};
