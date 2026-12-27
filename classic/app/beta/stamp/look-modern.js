// The postal stamp: a letter lies under a brass stamp. Once the hand has begun, the wax may crack, and then the stamp must not fall.
// A stand-in look for the trial: plain shapes drawn by code, paper and boards from the shared tools. It reads the rules and changes nothing in them.
import { clamp, ease, mix } from '../../engines/math/1.js';
import { put, pic, text, place, line, rr, wash, disc, shade, glow, tick, arrow, shape, INK } from '../../engines/paint/1/play.js';
import { art, board, button } from '../../engines/hand/1.js';
import { props, piece, thing } from '../../engines/props/1.js';
import { KNOB, TRAVEL, FALL, BEATS, LOOKS } from './rules.js';
await art(); await props('paper', 'shelf', 'thing_letter');
const WOOD = '#a06a3c', BRASS = '#d0963c', WAX = '#b23a2c', X = 215, Y = 478, HIGH = 290, SEAL = Y + 6, RING = 76, SOFT = '#5a4030';
/* the jagged line along which the wax parts */
const JAG = [[4, -48], [-8, -27], [7, -11], [-9, 7], [6, 22], [-4, 48]];
const blob = g => { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, r = 42 + [0, 3, -2, 2, 4, -1, 1, 3, -3, 2, 0, 4, -2, 1, 0][i], x = Math.cos(a) * r, y = Math.sin(a) * r; i ? g.quadraticCurveTo(Math.cos(a - .224) * (r + 4), Math.sin(a - .224) * (r + 4), x, y) : g.moveTo(x, y); } g.closePath(); };
const wax = g => { blob(g); g.fillStyle = wash(g, WAX, -44, -44, 88, 88); g.fill(); line(g, 2.8); g.beginPath(); g.arc(0, 0, 29, 0, 7); line(g, 2.4, 'rgba(70,16,10,.55)'); g.beginPath(); g.arc(-13, -15, 24, 3.4, 4.6); line(g, 3.4, 'rgba(255,226,200,.5)'); };
const half = s => g => { g.save(); g.beginPath(); g.moveTo(s * 70, -70); g.lineTo(JAG[0][0], -70); for (const p of JAG) g.lineTo(...p); g.lineTo(JAG[5][0], 70); g.lineTo(s * 70, 70); g.closePath(); g.clip(); wax(g); g.restore(); g.beginPath(); JAG.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); line(g, 3.4, INK); };
const seal = pic.bind(null);
const LEFT = () => seal('stamp half l', 150, 150, half(-1), 1), RIGHT = () => seal('stamp half r', 150, 150, half(1), 1), WHOLE = () => seal('stamp wax', 150, 150, wax, 1);
const head = g => { rr(g, -8, -264, 16, 244, 6); g.fillStyle = wash(g, WOOD, -8, -264, 16, 244); g.fill(); line(g, 2.6); rr(g, -26, -34, 52, 16, 6); g.fillStyle = wash(g, '#8a5a30', -26, -34, 52, 16); g.fill(); line(g, 2.6); rr(g, -42, -20, 84, 22, 6); g.fillStyle = wash(g, BRASS, -42, -20, 84, 22); g.fill(); line(g, 2.8); g.beginPath(); g.moveTo(-32, -13); g.lineTo(18, -13); line(g, 2.4, 'rgba(255,244,206,.6)'); };
/** what the hand should do, played by itself: first a letter that is stamped, then one whose wax cracks */
function lesson(way, t) {
  const F = FALL[way] * 1.5, len = F + 1700, stop = Math.floor(t / len) % 2 === 1, e = t % len - 500, v = { way, in: clamp((e + 500) / 250, 0, 1) * clamp((F + 1200 - e) / 200, 0, 1), pull: 0, fall: 0, turn: null, crack: false, mark: null, finger: 1 }, crack = F * (way === 1 ? .4 : .62), lift = way === 1 ? stop ? crack + 260 : F + 350 : stop ? F + 520 : F;
  v.finger = e < lift ? 1 : 0; v.pull = e < 0 ? 0 : e < lift ? clamp(e / 160, 0, 1) : 1 - clamp((e - lift) / 160, 0, 1); if (stop && e > crack) v.crack = true;
  if (way === 1) { const top = stop ? lift / F : 1; v.fall = e < 0 ? 0 : e < lift || !stop && e < F + 250 ? clamp(e / F, 0, 1) : top * (1 - clamp((e - (stop ? lift : F + 250)) / 260, 0, 1)); if (!stop && e > F) v.mark = 1; }
  else { if (e > 0 && e < (stop ? lift : F)) v.turn = clamp(e / F, 0, 1); if (!stop && e > F) { const q = e - F; v.fall = q < 90 ? q / 90 : 1 - clamp((q - 200) / 220, 0, 1); if (q > 80) v.mark = 1; } }
  return v;
}
export default (api, W) => {
  const { bits } = api, word = api.word;
  const P = place((g, V) => {
    g.fillStyle = wash(g, '#d9c39a', V.L, V.T, V.R - V.L, 380 - V.T, .5); g.fillRect(V.L, V.T, V.R - V.L, 380 - V.T); g.fillStyle = wash(g, '#a9794a', V.L, 372, V.R - V.L, V.B - 372, .6); g.fillRect(V.L, 372, V.R - V.L, V.B - 372); g.beginPath(); g.moveTo(V.L, 372); g.quadraticCurveTo(215, 368, V.R, 373); line(g, 3);
    /* the letter holes of the office, on the wall */ for (let j = 0; j < 3; j++) for (let i = Math.floor((V.L - 18) / 66); i * 66 + 18 < V.R; i++) { rr(g, i * 66 + 20, 118 + j * 76, 58, 68, 5); g.fillStyle = 'rgba(92,60,34,.5)'; g.fill(); line(g, 2.2, 'rgba(58,40,30,.55)'); if ((i * 5 + j * 3 & 3) !== 1) { g.fillStyle = 'rgba(240,226,194,.6)'; g.fillRect(i * 66 + 28 + (j & 1) * 8, 146 + j * 76, 34, 36); } }
  }, { lamps: () => [[215, 470, 280, 1], [215, 690, 240, .8], [60, 200, 190, .8], [370, 200, 190, .8]] });
  const panel = (g, y, h, lines, size = 19) => { piece(g, 'paper', X, y, 396, h); lines.forEach((t, i) => text(g, t, X, y + (i - (lines.length - 1) / 2) * size * 1.5, size, INK, { hold: 1 })); };
  /** the desk itself, from the plain numbers of v */
  function desk(g, v, now) {
    const pull = v.pull * TRAVEL, bottom = mix(HIGH, SEAL, v.fall);
    /* the letter and its seal */
    if (v.in > 0) { const e = ease(v.in); g.save(); g.globalAlpha = e; g.translate((1 - e) * 26, 0); shade(g, X, Y + 98, 150, 10, .4); piece(g, 'paper', X, Y, 306, 196); g.beginPath(); g.moveTo(X - 142, Y - 88); g.lineTo(X - 34, Y - 12); g.moveTo(X + 142, Y - 88); g.lineTo(X + 34, Y - 12); g.moveTo(X - 142, Y + 88); g.lineTo(X - 40, Y + 22); g.moveTo(X + 142, Y + 88); g.lineTo(X + 40, Y + 22); line(g, 2, 'rgba(90,64,40,.55)');
      if (v.crack) { put(g, LEFT(), X - 10, Y + 3, 1, -.09); put(g, RIGHT(), X + 10, Y - 2, 1, .1); } else put(g, WHOLE(), X, Y);
      if (v.mark) { g.globalAlpha = e * .9; shape(g, 'star', X, Y, 17, 'rgba(84,18,12,.75)', 2); } g.restore(); }
    /* way 2: a bead runs once round the seal and comes home to the notch */
    if (v.way === 2 && v.in > 0) { const o = ease(v.in); g.save(); g.globalAlpha = o; g.beginPath(); g.arc(X, Y, RING, 0, 7); line(g, 7, INK); line(g, 3.5, '#e9d3a0'); const a = -Math.PI / 2 + (v.turn || 0) * Math.PI * 2; if (v.turn) { g.beginPath(); g.arc(X, Y, RING, -Math.PI / 2, a); line(g, 5, BRASS); } rr(g, X - 5, Y - RING - 17, 10, 34, 4); g.fillStyle = '#2f8f88'; g.fill(); line(g, 2.4); disc(g, X + Math.cos(a) * RING, Y + Math.sin(a) * RING, 11, 11, '#fff3c8', 3); g.restore(); }
    /* the arm */
    rr(g, 30, 214, 22, 392, 7); g.fillStyle = wash(g, WOOD, 30, 214, 22, 392); g.fill(); line(g, 2.8); rr(g, 22, 598, 42, 16, 6); g.fillStyle = wash(g, BRASS, 22, 598, 42, 16); g.fill(); line(g, 2.6); rr(g, 24, 216, 214, 18, 7); g.fillStyle = wash(g, WOOD, 24, 216, 214, 18); g.fill(); line(g, 2.8);
    if (v.fall > .05) shade(g, X, SEAL + 4, 44, 7, .3 * v.fall); g.save(); g.beginPath(); g.rect(X - 60, 132, 120, 480); g.clip(); put(g, pic('stamp head', 110, 300, g => { g.translate(0, 134); head(g); }, 1), X, bottom - 134); g.restore();
    /* the handle in its slot */
    rr(g, X - 13, KNOB[1] - 26, 26, TRAVEL + 52, 13); g.fillStyle = '#4a2f1e'; g.fill(); line(g, 2.6); const y = KNOB[1] + pull; shade(g, X, y + 30, 36, 9, .45); disc(g, X, y, 35, 34, WOOD, 3); disc(g, X, y, 22, 21, BRASS, 2.4);
    if (v.ready && !v.pull) for (const s of [-1, 1]) arrow(g, X + s * 62, y + 26 + (api.calm ? 0 : Math.sin(now / 200) * 4), Math.PI / 2, 13);
  }
  /* what must be seen at night as by day is drawn over the dark: the parted wax, the bead */
  const over = (g, v) => { if (!api.night || v.in < 1) return; if (v.crack) { g.save(); g.translate(X, Y); for (const s of [-1, 1]) { g.save(); g.translate(s * 10, s < 0 ? 3 : -2); g.rotate(s * .095); g.beginPath(); JAG.slice(1, 5).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); line(g, 3, '#ffe2a8'); g.restore(); } g.restore(); } if (v.way === 2) { const a = -Math.PI / 2 + (v.turn || 0) * Math.PI * 2; glow(g, X + Math.cos(a) * RING, Y + Math.sin(a) * RING, 20, '#ffe2a8', .7); } };
  const finger = (g, v) => { const y = KNOB[1] + v.pull * TRAVEL, u = 1 - v.finger; g.save(); g.globalAlpha = u ? .75 : .95; disc(g, X + 6 + u * 40, y + 6 - u * 34, u ? 17 : 21, u ? 17 : 21, '#fff3c8', 3); g.restore(); };
  function rows(g) {
    const b = W.book, R = [['gauge', b.dev && word('dev', b.dev)], [1, b.w1 && word('res', b.w1)], [2, b.w2 && word('res', b.w2)]];
    R.forEach(([k, l], i) => { const y = 192 + i * 130; piece(g, 'paper', X, y, 402, 122); text(g, word('rows')[k], 398, y - 34, 19, INK, { al: 'right', hold: 1 }); (l || [word('empty')[k]]).forEach((t, j) => text(g, t, 398, y + (l ? 2 + j * 28 : 12), 16, SOFT, { al: 'right', hold: 1, w: 400 })); });
    const s = word('sum', b); if (s.length) { const all = b.dev && b.w1 && b.w2, L = all ? [...s, word('ask')] : s, h = 46 + L.length * 30; piece(g, 'paper', X, 536 + h / 2, 402, h); L.forEach((t, i) => text(g, t, 398, 536 + 38 + i * 30, 17, i === s.length ? '#0b5f60' : INK, { al: 'right', hold: 1, w: i === s.length ? 700 : 400 })); }
    else thing(g, { k: 'letter' }, X, 650, 130);
  }
  return {
    on: { stamp() { bits.add(X, SEAL, 5, { v: 46, r: 3, grow: 1.3, life: .4, o: .35, col: ['#e8dcc0', '#cdb48a'] }); } },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      const { scr, L, note, BT } = W;
      if (scr === 'desk') { rows(g); P.light(g, now); for (const k of ['gauge', 1, 2]) { const done = k === 'gauge' ? W.book.dev : W.book['w' + k], want = String(k) === W.want || !W.want && k !== 'gauge'; button(g, { ...BT[k], t: word(done ? 'redo' : 'start'), s: 20, c: want ? '#1f7f7c' : '#7a5a3c' }); } return; }
      const v = scr === 'how' ? lesson(W.way, now - W.shown) : W.at(now); desk(g, v, now); if (scr === 'how') finger(g, v); P.light(g, now); over(g, v); bits.draw(g, dt);
      if (scr === 'how') { panel(g, 160, 84, word('how', W.way), 18); button(g, { ...BT.go, t: word('go'), s: 21 }); return; }
      if (scr === 'gauge' && L) { const [a, b] = W.steps, sync = L.kind === 'sync', n = sync ? BEATS : LOOKS, i = sync ? a : b; panel(g, 160, 84, [word('tell')[L.kind], ''], 19); for (let j = 0; j < n; j++) disc(g, X + ((n - 1) / 2 - j) * 24, 177, 6, 6, j < i ? BRASS : '#cdb48a', 1.8); }
      else if (W.warm) panel(g, 160, 84, [...word('how', W.way).slice(1), word('trial')], 18);
      if (W.ph === 'done' && note && v.in > .5) { const k = note === 'stamp' ? L.stop && L.good === false ? 'broken' : '' : note, good = L.good !== false; if (k && !(L.kind && k !== 'early' && k !== 'late')) { board(g, X, 594, 236, 40, good ? '#2f6f5a' : '#8a3d2c'); text(g, word('note')[k], X, 594, 18, '#fff8e4', { hold: 1 }); } if (!L.kind && L.good !== null) tick(g, X + 122, Y - 66, 14, L.good); }
    }
  };
};
