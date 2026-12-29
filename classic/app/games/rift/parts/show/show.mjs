// لوحات الحوار (R31): لكل حوار لوحة كاملة تملأ الشاشة، لا يُركّب فوقها رأس ولا يد. الأماكن هنا ببكسل عرضه 1568 وارتفاعه 2357.
// L وF موضع الوجهين، تميل إليهما الكاميرا. lit أضواء تتنفس: [س، ص، نصف القطر]. clock مركز الساعة وقياس عقاربها، وat وقتها. dry ما تحت المظلّة: [من، إلى، تحت]
import { body } from './live.mjs';
const at = (L, F, ...lit) => ({ L, F, lit });
const SHOW = {
  /* R38 */ c02_a1: at([969, 381], null), c02_a2: at(null, [840, 493]), c02_a3: at([318, 532], [1203, 532]), c02_b1: at([743, 497], null), c02_b2: at(null, [850, 595]), c02_b3: at([470, 526], [1053, 482]), c03_a1: at([622, 582], [1075, 582]), c03_a2: at(null, [673, 537]), c03_a3: at([896, 437], null), c03_b1: at([610, 560], [1086, 549]), c03_b2: at([526, 448], [1086, 515]), c03_b3: at([605, 560], [952, 560]), c04_a1: at([482, 694], [1232, 672]), c04_a2: at([661, 739], [896, 728]), c04_a3: at([470, 560], [1154, 549]), c04_b1: at([588, 549], [1019, 560]), c04_b2: at([627, 661], [1266, 504]), c04_b3: at([470, 392], [1098, 392]), c05_a1: at([851, 582], null), c05_a2: at([513, 555], [1106, 580]), c05_a3: at([829, 594], null), c05_b1: at([851, 549], null), c05_b2: at([504, 381], [1036, 358]), c05_b3: at([493, 437], [1008, 448]), c06_a1: at([560, 549], [1042, 560]), c06_a2: at([627, 582], [1154, 594]), c06_a3: at([941, 627], null), c06_b1: at([582, 582], [997, 594]), c06_b2: at([181, 524], [1203, 511]), c06_b3: at([627, 414], [1120, 370]), /* / */
  open_1: at([885, 470], null), open_2: at(null, [790, 582]), open_3: at([437, 414], [1120, 381]), c01_a3: at([538, 526], null),
  c01_a1: at([498, 539], [1064, 528]), c01_a2: at([644, 638], [1131, 610]), c01_b1: at([594, 582], [952, 571]), c01_b2: at([806, 638], null), c01_b3: at([627, 526], [952, 515]),
  m1a: at([530, 610], [1030, 620], [480, 310, 330]), m1b: at([590, 680], [1020, 600], [260, 150, 300]), m2a: at([610, 630], [1080, 520], [485, 300, 330]), m2b: at([530, 620], [1080, 600], [310, 240, 300]),
  m3a: at([690, 660], [1100, 650], [725, 260, 320]), m3b: at([570, 600], [950, 600], [765, 1230, 260]), m4a: at([500, 660], [1110, 550], [650, 270, 320]), m4b: at([460, 640], [1040, 560], [1355, 130, 230]),
  m5a: at([570, 610], [1100, 660], [800, 240, 330]), m5b: at([480, 620], [990, 600]), m6a: at([500, 680], [1200, 620], [600, 340, 320]), m6b: at([480, 570], [1190, 520], [530, 280, 320]),
  m7a: at([600, 650], [1060, 650], [635, 250, 330]), m7b: at([540, 690], [1060, 730], [555, 290, 320]), m8a: at([640, 686], [1100, 612], [320, 612, 420]), m8b: at([600, 740], [1040, 710], [350, 370, 360], [785, 900, 260]),
  m9a: at([540, 690], [1040, 610], [565, 290, 320]), m9b: at([540, 660], [1080, 650], [475, 300, 320]), m10a: at([540, 540], [1110, 590], [540, 210, 320]), m10b: at([570, 660], [1150, 520], [900, 1290, 300]),
  m11a: at([690, 410], [1060, 420], [530, 90, 320]), m11b: at([560, 430], [1000, 420], [548, 80, 320]), m12a: at([620, 400], [1060, 400], [495, 170, 320]), m12b: { ...at([640, 735], [930, 735]), clock: [798, 279, 285] },
  b1a: { ...at([610, 540], [930, 343]), dry: [0, .78, .2] }, b1b: { ...at([620, 650], [1050, 650], [1400, 480, 380]), dry: [.1, 1.2, .16] }, b2a: at([420, 540], [1080, 520]), b2b: at([610, 500], [990, 530]),
  b3a: at([500, 580], [970, 500], [755, 740, 380]), b3b: at([590, 570], [930, 540], [137, 1210, 340]), b4a: at([490, 610], [1080, 550], [60, 1280, 330]), b4b: { ...at([590, 620], [1080, 630], [728, 1190, 300], [50, 760, 280]), clock: [800, 240, 226], at: [7.95 / 12, .95] },
  b4c: { ...at([630, 690], null, [930, 920, 330]), clock: [864, 243, 216], at: [11.6 / 12, .6] }, b5a: at([640, 490], [1190, 310], [350, 90, 330]), b5b: at([490, 580], [1070, 500]), b6a: at([560, 560], [930, 640]), b6b: at([392, 735], [1127, 588]),
  e0: at([500, 670], [1040, 660], [580, 380, 330]), ea: at([420, 540], [1120, 470], [600, 260, 320]), eb: { ...at([620, 540], [820, 460], [50, 560, 320]), dry: [.05, 1.05, .17] }, ec: at([600, 570], [950, 450], [1220, 220, 320]),
  e19b: at([590, 590], [1060, 590], [705, 210, 300], [977, 210, 300]), e19a: at([570, 590], [1120, 640], [800, 180, 420]), e20b: at([640, 680], [1200, 610], [140, 270, 330]), e20a: at([510, 600], [1060, 600], [150, 350, 320], [295, 1290, 260]),
  e21b: { ...at([650, 640], [1070, 580], [1450, 620, 330]), dry: [0, .94, .27] }, e21m: at(null, [750, 490], [748, 80, 300]), e21a: at([441, 540], [1053, 490])
};
/** أين الأداة في اللوحة، فيقع الفعل عليها ولا تُرسم فوقها أداة ثانية: موضع واحد، أو [من، إلى] للسحب */
const ON = {
  /* R38 */ c02_a3: { door: [737, 825] }, c02_b1: { flower: [[331, 810], [1290, 1023]] }, c03_a2: { reel: [1050, 1004] }, c03_b1: { reel: [1016, 958] }, c04_a1: { mirror: [846, 812] }, c04_b1: { photoR: [[1131, 1131], [795, 1131]] }, c05_a2: { paper: [1005, 1274] }, c05_b1: { paper: [784, 1142] }, c06_a1: { book: [582, 1075] }, c06_b2: { book: [[701, 786], [1243, 860]] }, /* / */
  c01_b1: { scratch: [737, 988] },
  m1a: { chest: [[836, 1122], [560, 880]] }, m1b: { scratch: [775, 1080] }, m2a: { door: [790, 650] }, m2b: { flower: [[420, 1000], [690, 960]] }, m3a: { reel: [605, 1085] }, m3b: { reel: [1008, 1250] }, m4a: { mirror: [810, 860] }, m4b: { photoR: [[965, 1090], [700, 1240]] },
  m5a: { paper: [1000, 1270] }, m5b: { paper: [620, 1200] }, m6a: { book: [650, 830] }, m6b: { book: [[840, 790], [1190, 860]] }, m7a: { clock: [864, 1103] }, m7b: { candle: [860, 900] }, m9a: { thread: [[640, 1000], [930, 1040]] }, m9b: { thread: [720, 1170] },
  m10a: { tape: [900, 1180] }, m10b: { chest: [[760, 1100], [1020, 1240]] }, m11a: { photoL: [[810, 820], [1060, 560]] }, m11b: { camera: [830, 640] }, m12a: { chest: [[815, 1290], [815, 1570]] }, m12b: { clock: [798, 279] },
  b1a: { cloth: [[825, 1320], [760, 1010]], umbrella: [794, 440] }, b1b: { rib: [1190, 1040], loaf: [775, 885] }, b2a: { table: [820, 900], door: [790, 350] }, b2b: { chest: [[950, 1300], [1220, 1290]], cup: [[770, 690], [1010, 790]] }, b3a: { pot: [[500, 1250], [820, 1280]], lamp: [[755, 740], [520, 880]] }, b3b: { reel: [1085, 1225] },
  b4a: { door: [850, 700], knob: [800, 1190], bread: [[1220, 1000], [560, 1000]] }, b4b: { clock: [800, 240], camera: [940, 905] }, b4c: { clock: [864, 243] }, b5a: { comb: [[640, 960], [445, 1290]], door: [1225, 560] }, b5b: { door: [800, 300], paper: [720, 1180] }, b6a: { cup2: [[850, 890], [1130, 1450]], switch: [780, 1480] },
  e19b: { driver: [[1180, 1310], [860, 1400]] }, e19a: { void: [640, 1220] }, e20b: { void: [[1050, 1300], [750, 900]] }, e20a: { void: [735, 1160] }, e21b: { void: [[1120, 1240], [830, 980]] }, e21a: { void: [840, 610] }
};
const kept = new Map();
export const showOf = p => { if (!p) return null; const q = SHOW[p.id]; return q && { ...q, id: p.id, o: ON[p.id] || {}, near: p.cut ? 1 : 0, ink: /^c\d/.test(p.id) }; };
export const load = id => { let q = kept.get(id); if (!q) { q = (async () => { const i = new Image(); i.src = new URL(`art/${id}.webp`, import.meta.url).href; await i.decode(); return i; })(); kept.set(id, q); q.catch(() => kept.delete(id)); if (kept.size > 4) kept.delete(kept.keys().next().value); } return q; };
const mid = (a, b, k) => a + (b - a) * k, lim = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
/** اللوحة خلف المسرح: صورتان يذوب بينهما الانتقال، والكاميرا تقترب من المتكلم */
export function easel(el) {
  const box = document.createElement('div'); box.className = 'pts'; el.prepend(box); let now = null, img = null, old = null, k = 1, c = null, live = null;
  return {
    get view() { return c; }, get shown() { return now; },
    get body() { return live; }, get unit() { return c.w / 1568; }, get zoom() { return c.z; },
    /** i اللوحة، وq قطعها الحية إن وصلت */
    put(p, i, q) { if (now?.id === p.id) { now = p; return; } old?.remove(); old = img; now = p; k = old ? 0 : 1; const pic = i.cloneNode(); pic.alt = ''; img = document.createElement('div'); img.append(pic); img.style.opacity = k; box.append(img); live = body(img, p.id, q); },
    /** spk المتكلم، push شدة الاقتراب، drag الإصبع */
    draw({ W, H, t, dt, spk, push, drag, shake, fade, calm, eye }) {
      if (!now) return; const w = Math.max(W * 1.06, H * 1568 / 2357), h = w * 2357 / 1568, f = now[spk], z = 1.015 + now.near * .09 + (f ? .035 + push * .035 : 0) + (calm ? 0 : Math.sin(t * .16) * .008), both = now.L && now.F ? [(now.L[0] + now.F[0]) / 2, (now.L[1] + now.F[1]) / 2] : now.L || now.F, far = now.L && now.F ? lim((Math.abs(now.F[0] - now.L[0]) - 740) / 160, 0, 1) : 0, aim = f ? [mid(both[0], f[0], .22 + far * .7), mid(both[1], f[1], .6)] : eye || both, s = calm ? 0 : shake * 9;
      const tx = -(aim[0] / 1568 - .5) * w * z * .9 - drag[0] * 16 + (calm ? 0 : Math.sin(t * .21) * 3), ty = -(z - 1) * aim[1] / 2357 * h * .8 + drag[1] * 8; c ||= { x: tx, y: ty, z: z + .045 }; const e = Math.min(1, dt * (eye ? 3 : 1.15)); c.x = mid(c.x, tx, e); c.y = mid(c.y, ty, e); c.z = mid(c.z, z, e); const room = Math.max(0, (w * c.z - W) / 2 - s);
      c.w = w * c.z; c.h = h * c.z; c.l = W / 2 - c.w / 2 + lim(c.x, -room, room) + Math.sin(t * 61) * s; c.t = Math.max(Math.min(0, H - c.h), Math.min(0, c.y + (Math.sin(t * 53) - 1) * s)); k = Math.min(1, k + dt * 1.25); if (k >= 1 && old) { old.remove(); old = null; }
      for (const q of [old, img]) if (q) { q.style.width = w + 'px'; q.style.height = h + 'px'; q.style.transform = `translate3d(${c.l}px,${c.t}px,0) scale(${c.z})`; } img.style.opacity = k * k * (3 - 2 * k) * fade;
    },
    /** موضع نقطة من اللوحة على الشاشة */
    on: ([x, y]) => [c.l + x / 1568 * c.w, c.t + y / 2357 * c.h],
    /** ضوء الفوانيس، ثم عقارب الساعة */
    live(g, t, m, fade, I, tick) {
      if (!c) return; g.save(); g.globalCompositeOperation = 'lighter'; for (const [i, q] of now.lit.entries()) { const [x, y] = this.on(q), r = q[2] / 1568 * c.w, a = (.13 + m * (.045 * Math.sin(t * 2.3 + i * 2) + .03 * Math.sin(t * 7.1 + i))) * fade * k, o = g.createRadialGradient(x, y, 0, x, y, r); o.addColorStop(0, `rgba(255,190,90,${a})`); o.addColorStop(.4, `rgba(255,160,60,${a * .42})`); o.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = o; g.fillRect(x - r, y - r, r * 2, r * 2); } g.restore();
      const fl = live?.flame; if (fl) { const [x, y] = this.on(fl), r = this.unit * (330 + Math.sin(t * 9) * 14 + Math.sin(t * 23) * 9), o = g.createRadialGradient(x, y, 0, x, y, r); g.save(); g.globalCompositeOperation = 'lighter'; o.addColorStop(0, `rgba(255,186,84,${.4 * live.glow()})`); o.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = o; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
      if (now.clock && I.hand_min) { const [x, y] = this.on(now.clock), s = now.clock[2] / 1568 * c.w; for (const [i, a] of now.at ? [[I.hand_hour, now.at[0]], [I.hand_min, now.at[1]]] : [[I.hand_hour, 3.17 / 12], [I.hand_min, (10 + tick) / 60]]) { g.save(); g.globalAlpha = fade * k; g.translate(x, y); g.rotate(a * TAU); g.drawImage(i, -s / 2, -s / 2, s, s); g.restore(); } }
    },
    /** العتمة، والمصباح يفتح فيها موضعًا */
    night(g, W, H, dark, [x, y], S) { if (dark < .01) return; g.save(); g.fillStyle = `rgba(5,6,20,${dark * .86})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; const r = 175 * S, o = g.createRadialGradient(x, y, r * .15, x, y, r); o.addColorStop(0, '#000'); o.addColorStop(.55, 'rgba(0,0,0,.7)'); o.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = o; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  };
}
