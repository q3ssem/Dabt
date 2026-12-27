// The old quay, seen from the side. A trial of the way a stage goes, not a page of the story.
// The painting is one long picture, cut by lab/curse/quay_cut.py into what is near, its door, and what is far, which passes slower. One point here is 2.5 of its pixels, and the lines below are read off it: a lane, and behind it a low jetty (1), a tower (2) and a terrace (3), to whose tops she climbs
import { loadLife, clouds, gulls, flag } from '../life/life.js'; import { walkTo, loadHero, side, STRIDE, LEG, SHAPE } from '../crew/crew.js';
const IMG = {}, get = n => IMG[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(i); }; i.onerror = () => { delete IMG[n]; no(Error(n)); }; i.src = new URL(`./art/${n}.webp`, import.meta.url).href; });
const DUO = { r: 0, n: 1 }, W = 1843, FLOOR = 600, BACK = 44, INK = '#3a2414', JETTY = { x0: 236, x1: 455, h: 55 }, TOWER = { x0: 621, x1: 897, h: 145 }, TERRACE = { x0: 1188, x1: 1831, h: 143 }, LX = 690, RX = 1275, GX = 1631, DESK = 1042;
const top = b => FLOOR - b.h, mid = b => top(b) - 20, deck = b => [b.x0 + 10, top(b) - 6, b.x1 - 10, top(b) - 6, b.x1 - 10, top(b) - BACK + 14, b.x0 + 10, top(b) - BACK + 14], at = (b, x, y) => x > b.x0 - 2 && x < b.x1 + 2 && y < top(b) + 4;
const person = (g, api, o, n) => { g.save(); g.translate(o.x, o.y); g.scale(o.face, 1); walkTo(g, n, Object.assign(o, { paint: true, climbs: true }), api.t, api.size(o.y), api.calm); g.restore(); };
// what is far: the same painting beside itself turned over, so that it never ends
const far = (g, api, X, w, t) => { const i = IMG.far, k = .4, iw = i.width * k, ih = i.height * k, y = 600 - 1038 * k, x0 = api.cam * .8; for (let j = Math.floor((X - x0) / iw); j * iw + x0 < X + w; j++) { g.save(); g.translate(x0 + j * iw + (j & 1 ? iw : 0), y); g.scale(j & 1 ? -1 : 1, 1); g.drawImage(i, 0, 0, iw + .6, ih); g.restore(); }
  g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let n = 0; n < 34; n++) { const v = (n * .618) % 1, y = 484 + v * 100, p = .5 + v * .35, x = X + ((n * 171 - api.cam * p + t * (5 + v * 9)) % (w + 120) + w + 120) % (w + 120) - 60; g.globalAlpha = Math.max(0, Math.sin(t * (.7 + v) + n * 1.9)) * .5; g.lineWidth = .8 + v; g.beginPath(); g.moveTo(x - 9 - v * 12, y); g.quadraticCurveTo(x, y - 2 - v * 2, x + 9 + v * 12, y); g.stroke(); } g.globalAlpha = 1; };
export default {
  load: () => Promise.all([loadHero(['riwaa', 'nabdh']), loadLife(), ...['far', 'near', 'gate', 'boat', 'rungs', 'rope', 'arm', 'net', 'idle', 'works', 'crank'].map(n => IMG[n] instanceof Image ? IMG[n] : get(n))]),
  name: 'الرصيف القديم', w: W, side, run: false, lead: 16, show: [222, 782], from: [150, 634], mate: [92, 628], stride: [STRIDE.riwaa, STRIDE.nabdh], leg: [LEG.riwaa, LEG.nabdh], shape: [SHAPE.riwaa, SHAPE.nabdh], gaze: GX, size: () => .92,
  land: [[14, 612, W - 14, 612, W - 14, 656, 14, 656], deck(JETTY), deck(TOWER), deck(TERRACE)], region: (x, y) => at(JETTY, x, y) ? 1 : at(TOWER, x, y) ? 2 : at(TERRACE, x, y) ? 3 : 0,
  links: [
    { kind: 'low', a: [JETTY.x0 - 16, 618], b: [JETTY.x0 + 26, mid(JETTY)], ra: 0, rb: 1, edge: [JETTY.x0, top(JETTY) - 12], side: 1 }, { kind: 'low', a: [JETTY.x1 + 16, 618], b: [JETTY.x1 - 26, mid(JETTY)], ra: 0, rb: 1, edge: [JETTY.x1, top(JETTY) - 12], side: -1 },
    { kind: 'ladder', a: [LX, 618], b: [LX, top(TOWER) - 18], ra: 0, rb: 2, edge: [LX, top(TOWER)] }, { kind: 'high', a: [TOWER.x1 + 16, 618], b: [TOWER.x1 - 28, mid(TOWER)], ra: 0, rb: 2, edge: [TOWER.x1, top(TOWER) - 12], side: -1 },
    { kind: 'high', a: [TERRACE.x0 - 16, 618], b: [TERRACE.x0 + 28, mid(TERRACE)], ra: 0, rb: 3, edge: [TERRACE.x0, top(TERRACE) - 12], side: 1 }, { kind: 'rope', a: [RX, 618], b: [RX, top(TERRACE) - 18], ra: 0, rb: 3, edge: [RX, top(TERRACE)] }],
  hello: [[DUO.r, 'ذلك الباب هو طريقنا. لنرَ إن كان يُفتح.'], [DUO.n, 'المكان ساكن أكثر من اللازم.']],
  changed: [[DUO.n, 'سمعت الخشب يتحرك!'], [DUO.r, 'الباب مفتوح. هيا.']],
  items: { crank: { name: 'ذراع نحاسي', draw(g) { const i = IMG.crank; if (i instanceof Image) g.drawImage(i, 3, 13, 52, 32); } } },
  spots: [
    { id: 'boat', box: [452, 478, 100, 62], stand: [430, mid(JETTY)], lines: [[[DUO.r, 'قارب مربوط من زمن. الحبل يبس عليه.']], [[DUO.n, 'لن يحملنا هذا.']]] },
    { id: 'mark', box: [1390, 552, 150, 50], stand: [1460, 630], lines: [[[DUO.r, 'الطحلب يرسم خطًا على الحجر.'], [DUO.n, 'كان الماء يصل إلى هناك!']], [[DUO.r, 'الماء هنا يصعد وينزل. سأتذكر الخط.']]] },
    { id: 'net', box: [758, 392, 84, 62], stand: [768, mid(TOWER)], take: 'crank', cover: 'net', found: [[DUO.n, 'انظري! تحت الشبك شيء يلمع.']], taken: [[DUO.r, 'ذراع نحاسي. من أي آلة سقط؟']], lines: [[[DUO.r, 'برميل وشبك قديم، ولا شيء غيره.']]] },
    { id: 'desk', box: [DESK - 46, 476, 92, 134], stand: [DESK - 58, 632], play: 'p01.0', needs: 'crank', lack: [[DUO.r, 'آلة من خشب ونحاس… وقطعها تتحرك.'], [DUO.n, 'هنا محور. كان فيه ذراع.']], have: [[DUO.n, 'الذراع الذي وجدناه! اختاريه من الحقيبة.']], fits: [[DUO.r, 'دخل في مكانه. لنرَ ما الذي يحركه.']], after: [[DUO.r, 'الآلة تعمل، والباب يتبعها.']] },
    { id: 'gate', box: [GX - 40, 300, 80, 122], stand: [GX, mid(TERRACE)], exit: [GX, top(TERRACE) - BACK + 18], shut: [[DUO.r, 'باب ثقيل، ولا ثقب فيه لمفتاح.'], [DUO.n, 'أسمع سلسلة خلفه… تنزل إلى جهة الآلة.']] }
  ],
  draw(g, api) {
    const n = api.night, s = api.state.s, t = api.calm ? 0 : api.t; api.open = (api.open ?? (s.done ? 1 : 0)) + ((s.done ? 1 : 0) - (api.open ?? 0)) * .022; const o = api.open, X = api.cam - 40, w = api.wide + 80, on = (a, b) => b > X && a < X + w;
    g.fillStyle = '#75c8fe'; g.fillRect(X, -600, w, 790); far(g, api, X, w, t); clouds(g, X, w, api.cam, t, [236, 330]); gulls(g, X, w, api.cam, t, [240, 420]);
    if (on(420, 580)) { g.save(); g.translate(506, 516 + Math.sin(t * 1.1) * 1.6); g.rotate(Math.sin(t * .8) * .02); const b = IMG.boat; g.fillStyle = 'rgba(8,50,66,.4)'; g.beginPath(); g.ellipse(2, 32, 62, 7, 0, 0, 7); g.fill(); g.drawImage(b, -62, -40, 124, 124 * b.height / b.width); g.restore(); }
    g.fillStyle = '#93d3fb'; g.save(); g.drawImage(IMG.near, 0, 184.8, W + .2, 576); if (on(GX - 50, GX + 50)) { g.translate(GX - 38.5, 0); g.scale(1 - o * .8, 1); g.drawImage(IMG.gate, 0, 300, 76.8, 121.6); } g.restore();
    // the ladder and the rope go on above the wall by the height of a body: so the hands have something to hold up to the last step
    const c = top(TERRACE); g.drawImage(IMG.rungs, LX - 21, 262, 42, 350); g.save(); g.translate(RX + 68, 0); g.scale(-1, 1); g.drawImage(IMG.arm, -10, c - 200, 92, 176); g.restore(); g.drawImage(IMG.rope, RX - 11, c - 186, 22, 604 - c + 186);
    // the machine, and the chain from it to the door
    const M = IMG[s.seen['put-crank'] || s.done ? 'works' : 'idle'], mw = 84, mh = mw * M.height / M.width; g.fillStyle = 'rgba(60,30,12,.3)'; g.beginPath(); g.ellipse(DESK, 612, 50, 5, 0, 0, 7); g.fill(); g.drawImage(M, DESK - mw / 2, 614 - mh, mw, mh);
    flag(g, TOWER.x1 - 17, mid(TOWER) - 12, t);
    // what lies on the tower
    if (on(740, 860)) { const y = mid(TOWER) - 10; if (!s.seen.net) g.drawImage(IMG.net, 758, y - 26, 68, 27); const cx = 790, cy = y - 4; if (s.seen.net && !s.seen['got-crank']) { g.fillStyle = 'rgba(60,30,12,.3)'; g.beginPath(); g.ellipse(cx, cy + 7, 17, 3, 0, 0, 7); g.fill(); g.drawImage(IMG.crank, cx - 18, cy - 13, 36, 22); } else if (!s.seen.net && !api.calm) { g.save(); g.translate(786, y - 10); g.globalAlpha = Math.max(0, Math.sin(api.t * 1.8)) ** 6; g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 15, q = i * Math.PI / 4; g.lineTo(Math.sin(q) * r, -Math.cos(q) * r); } g.fill(); g.restore(); } }
    if (api.ring) { const r = api.ring; g.globalAlpha = 1 - r.t; g.strokeStyle = '#fff6da'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(r.x, r.y, 13 + r.t * 24, 5 + r.t * 9, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    for (const [p, k] of [[api.A, 'riwaa'], [api.B, 'nabdh']].sort((a, c) => a[0].y - c[0].y)) person(g, api, p, k);
    // the water before the quay, and things so near that they pass faster than she walks
    { const y = 754, q = g.createLinearGradient(0, y, 0, y + 80); q.addColorStop(0, 'rgba(38,150,180,.86)'); q.addColorStop(1, '#125a78'); g.fillStyle = q; g.beginPath(); g.moveTo(X, y + 300); for (let x = X; x <= X + w; x += 12) g.lineTo(x, y + Math.sin(x * .03 + t * 1.3) * 2.2 + Math.sin(x * .011 - t * .8) * 2); g.lineTo(X + w, y + 300); g.fill(); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 2; g.beginPath(); for (let x = X; x <= X + w; x += 12) g.lineTo(x, y + Math.sin(x * .03 + t * 1.3) * 2.2 + Math.sin(x * .011 - t * .8) * 2); g.stroke(); }
    if (n) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#7388c2'; g.fillRect(X, -600, w, 1700); g.globalCompositeOperation = 'screen'; for (const [x, y, r, k] of [[774, 517, 60, .6], [GX, 366, 90, .25 + .4 * o], [DESK, 520, 80, .35]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,190,90,${k})`); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.restore(); }
    // what is near catches the light
    for (const p of this.spots) { if (!api.seen(p) || api.busy) continue; const c = api.close(p); if (c <= 0) continue; const x = p.box[0] + p.box[2] / 2, y = p.box[1] - 8 + Math.sin(api.t * 3) * 2; g.globalAlpha = c; g.fillStyle = '#ffd84d'; g.strokeStyle = '#5b3a0c'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }
  }
};
