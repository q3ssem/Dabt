// The old quay, painted. A trial of the way a stage goes, not a page of the story.
import { walkTo, loadCrew, side, STRIDE, LEG, SHAPE } from '../crew/crew.js';
const IMG = {}, get = n => IMG[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(i); }; i.onerror = () => { delete IMG[n]; no(Error(n)); }; i.src = new URL(`./art/${n}.webp`, import.meta.url).href; });
const U = .3794, S = a => a.map(v => +(v * U).toFixed(1)), DUO = { r: 0, n: 1 }; // the outlines below are read off the painting, 1848 by 2003
const person = (g, api, o, n) => { g.save(); g.translate(o.x, o.y); g.scale(o.face, 1); walkTo(g, n, o.face < 0 ? { ...o, dir: Math.PI - o.dir } : o, api.t, api.size(o.y), api.calm); g.restore(); };
const SEA = new Path2D2('M0 760H270L300 960L0 1005ZM690 762H1180L1230 850V870L1150 880L920 960L690 930ZM935 1000L1105 965V1035L1060 1050V1060L940 1075Z'), POOL = new Path2D2('M560 1240L600 1290L660 1335L800 1330L1000 1310L1235 1270L1250 1210L1060 1150V1070H940L860 1105L700 1140L590 1195Z');
function Path2D2(d) { return typeof Path2D === 'undefined' ? null : new Path2D(d); }
const shine = (g, clip, t, x0, x1, y0, y1, n, long) => { g.save(); g.scale(U, U); g.clip(clip); g.lineCap = 'round'; g.strokeStyle = '#fff'; for (let i = 0; i < n; i++) { const a = i * 137.5 % 1, y = y0 + (y1 - y0) * ((i * .618) % 1), near = (y - y0) / (y1 - y0), x = x0 + ((i * 397 + t * (9 + near * 16)) % (x1 - x0)), k = Math.max(0, Math.sin(t * (.7 + a) + i * 1.9)); g.globalAlpha = k * .5; g.lineWidth = 2 + near * 2.4; const w = long * (.5 + near); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - 5 * near - 2, x + w, y); g.stroke(); } g.restore(); };
export default {
  load: () => Promise.all([loadCrew(['riwaa', 'nabdh']), ...['quay', 'door', 'boat', 'idle', 'works', 'crank'].map(n => IMG[n] instanceof Image ? IMG[n] : get(n))]),
  name: 'الرصيف القديم', w: 701, side, run: true, show: [92, 728], from: S([640, 1560]), mate: S([500, 1540]), stride: [STRIDE.riwaa, STRIDE.nabdh], leg: [LEG.riwaa, LEG.nabdh], shape: [SHAPE.riwaa, SHAPE.nabdh], gaze: 516, size: y => .4 + (y - 380) * .00148,
  land: [[15, 1215, 330, 1215, 500, 1240, 530, 1325, 620, 1385, 780, 1378, 1240, 1315, 1500, 1328, 1550, 1290, 1610, 1170, 1833, 1170, 1833, 1850, 15, 1850], [325, 1250, 350, 1165, 400, 1105, 480, 1060, 580, 1022, 700, 996, 800, 982, 925, 974, 935, 994, 850, 1006, 720, 1034, 620, 1084, 560, 1150, 535, 1260], [905, 972, 1040, 974, 1150, 936, 1225, 936, 1225, 965, 1160, 966, 1045, 994, 905, 998], [1150, 936, 1235, 936, 1248, 1070, 1132, 1070], [1085, 1048, 1250, 1036, 1440, 1046, 1500, 1070, 1500, 1115, 1330, 1100], [1225, 1326, 1262, 1294, 1530, 1308, 1545, 1345, 1230, 1345], [1335, 1080, 1495, 1090, 1585, 1155, 1525, 1335, 1255, 1310, 1300, 1190, 1330, 1130]].map(S),
  stairs: [{ poly: S([1240, 1282, 1262, 1200, 1294, 1160, 1318, 1120, 1335, 1086, 1498, 1100, 1600, 1150, 1540, 1318]), near: S([1200, 1360, 1240, 1200, 1300, 1040, 1520, 1050, 1640, 1140, 1580, 1380]), x: S([1300, 1500]), rows: [[1290, 1316], [1249, 1271], [1204, 1222], [1162, 1180], [1118, 1137], [1081, 1098]].map(S), rise: 26 * U },
    { poly: S([1118, 1036, 1150, 941, 1258, 941, 1262, 1030]), near: S([1080, 1062, 1110, 925, 1280, 925, 1300, 1056]), x: S([1180, 1240]), rows: [[1034, 1026], [1008, 1006], [990, 990], [973, 973], [957, 957], [941, 941]].map(S), rise: 13 * U }],
  blocks: [S([1635, 1160, 1840, 1160, 1840, 1290, 1625, 1290])],
  hello: [[DUO.r, 'ذلك الباب هو طريقنا. لنرَ إن كان يُفتح.'], [DUO.n, 'المكان ساكن أكثر من اللازم.']],
  changed: [[DUO.n, 'سمعت الخشب يتحرك!'], [DUO.r, 'الباب مفتوح. هيا.']],
  items: { crank: { name: 'ذراع نحاسي', draw(g) { const i = IMG.crank; if (i instanceof Image) g.drawImage(i, 3, 13, 52, 32); } } },
  spots: [
    { id: 'boat', box: S([600, 1100, 270, 200]), stand: S([700, 1405]), lines: [[[DUO.r, 'قارب مربوط من زمن. الحبل يبس عليه.']], [[DUO.n, 'لن يحملنا هذا.']]] },
    { id: 'mark', box: S([1055, 1075, 230, 130]), stand: S([1200, 1350]), lines: [[[DUO.r, 'الطحلب يرسم خطًا على الحجر.'], [DUO.n, 'كان الماء يصل إلى هناك!']], [[DUO.r, 'الماء هنا يصعد وينزل. سأتذكر الخط.']]] },
    { id: 'net', box: S([145, 1030, 200, 130]), stand: S([400, 1232]), take: 'crank', cover: 'net', found: [[DUO.n, 'انظري! تحت الشبك شيء يلمع.']], taken: [[DUO.r, 'ذراع نحاسي. من أي آلة سقط؟']], lines: [[[DUO.r, 'برميل وشبك قديم، ولا شيء غيره.']]] },
    { id: 'desk', box: S([1650, 1020, 175, 270]), stand: S([1590, 1342]), play: 'p01.0', needs: 'crank', lack: [[DUO.r, 'آلة من خشب ونحاس… وقطعها تتحرك.'], [DUO.n, 'هنا محور. كان فيه ذراع.']], have: [[DUO.n, 'الذراع الذي وجدناه! اختاريه من الحقيبة.']], fits: [[DUO.r, 'دخل في مكانه. لنرَ ما الذي يحركه.']], after: [[DUO.r, 'الآلة تعمل، والباب يتبعها.']] },
    { id: 'gate', box: S([1270, 800, 170, 230]), stand: S([1362, 1062]), exit: S([1362, 1052]), shut: [[DUO.r, 'باب ثقيل، ولا ثقب فيه لمفتاح.'], [DUO.n, 'أسمع سلسلة خلفه… تنزل إلى جهة الآلة.']] }
  ],
  draw(g, api) {
    const n = api.night, s = api.state.s, t = api.calm ? 0 : api.t; api.open = (api.open ?? (s.done ? 1 : 0)) + ((s.done ? 1 : 0) - (api.open ?? 0)) * .022; const o = api.open, X = api.cam - 40, W = api.wide + 80;
    g.fillStyle = '#9ad8ff'; g.fillRect(X, -400, W, 420); g.drawImage(IMG.quay, 0, 0, 701, 760); if (t) { shine(g, SEA, t, 0, 1240, 775, 1000, 46, 26); shine(g, POOL, t + 40, 560, 1260, 1090, 1330, 26, 20); }
    // the boat, lying in the water of the basin
    g.save(); g.translate(278, 466 + Math.sin(t * 1.1) * 1.3); g.rotate(Math.sin(t * .8) * .018); g.fillStyle = 'rgba(8,50,66,.42)'; g.beginPath(); g.ellipse(2, 21, 47, 9, -.1, 0, 7); g.fill(); const b = IMG.boat; g.drawImage(b, -50, -32, 100, 100 * b.height / b.width); g.restore();
    g.save(); g.scale(U, U); g.beginPath(); g.ellipse(735, 1303, 112, 15, -.12, 0, 7); g.fillStyle = 'rgba(38,120,140,.5)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.5; g.stroke(); g.restore();
    // the door swings on its left side, and behind it is dark
    if (o > .01) { g.save(); g.scale(U, U); const D = IMG.door; g.beginPath(); g.moveTo(1325, 1027); g.lineTo(1325, 880); g.quadraticCurveTo(1361, 800, 1397, 880); g.lineTo(1397, 1027); const q = g.createLinearGradient(0, 850, 0, 1030); q.addColorStop(0, '#120d0b'); q.addColorStop(1, '#4a3320'); g.fillStyle = q; g.fill(); g.drawImage(D, 1318, 832, 84 * (1 - o * .72), 200); g.restore(); }
    // the machine by the wall
    const M = IMG[s.seen['put-crank'] || s.done ? 'works' : 'idle'], mw = 66, mh = mw * M.height / M.width; g.fillStyle = 'rgba(60,30,12,.3)'; g.beginPath(); g.ellipse(656, 489, 38, 5, 0, 0, 7); g.fill(); g.drawImage(M, 659 - mw / 2, 491 - mh, mw, mh);
    // what lies by the net
    const cx = 120, cy = 437; if (s.seen.net && !s.seen['got-crank']) { const i = IMG.crank; g.fillStyle = 'rgba(60,30,12,.3)'; g.beginPath(); g.ellipse(cx, cy + 6, 15, 3, 0, 0, 7); g.fill(); g.drawImage(i, cx - 15, cy - 9, 30, 18.6); }
    else if (!s.seen.net && !api.calm) { const v = Math.max(0, Math.sin(api.t * 1.8)) ** 6; g.save(); g.translate(108, 424); g.scale(.8, .8); g.globalAlpha = v; g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 13, a = i * Math.PI / 4; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); g.restore(); }
    if (api.ring) { const r = api.ring, z = api.size(r.y); g.globalAlpha = 1 - r.t; g.strokeStyle = '#fff6da'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(r.x, r.y, (13 + r.t * 24) * z, (5 + r.t * 9) * z, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    for (const [p, k] of [[api.A, 'riwaa'], [api.B, 'nabdh']].sort((a, c) => a[0].y - c[0].y)) person(g, api, p, k);
    if (n) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#7388c2'; g.fillRect(X, -400, W, 1300); g.globalCompositeOperation = 'screen'; for (const [x, y, r, a] of [[213, 322, 46, .75], [479, 228, 26, .8], [516, 372, 40, .35 * o]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,190,90,${a})`); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.restore(); }
    // what is near catches the light
    for (const p of this.spots) { if (!api.seen(p) || api.busy) continue; const c = api.close(p); if (c <= 0) continue; const x = p.box[0] + p.box[2] / 2, y = p.box[1] - 8 + Math.sin(api.t * 3) * 2; g.globalAlpha = c; g.fillStyle = '#ffd84d'; g.strokeStyle = '#5b3a0c'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }
  }
};
