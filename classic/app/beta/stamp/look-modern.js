// The postal stamp: a letter lies under a brass stamp. Once the hand has begun, the wax may crack, and then the stamp must not fall.
// A stand-in look for the trial: plain shapes drawn by code, paper and boards from the shared tools. It reads the rules and changes nothing in them.
import { clamp, ease, mix } from '../../engines/math/1.js';
import { put, pic, text, place, line, rr, wash, disc, shade, tick, arrow, shape, INK } from '../../engines/paint/1/play.js';
import { art, board, button } from '../../engines/hand/1.js';
import { props, piece } from '../../engines/props/1.js';
import { KNOB, TRAVEL } from './rules.js';
await art(); await props('paper');
const WOOD = '#a06a3c', BRASS = '#d0963c', WAX = '#b23a2c', X = 215, Y = 478, HIGH = 290, SEAL = Y + 6;
/* the jagged line along which the wax parts */
const JAG = [[4, -48], [-8, -27], [7, -11], [-9, 7], [6, 22], [-4, 48]];
const blob = g => { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, r = 42 + [0, 3, -2, 2, 4, -1, 1, 3, -3, 2, 0, 4, -2, 1, 0][i], x = Math.cos(a) * r, y = Math.sin(a) * r; i ? g.quadraticCurveTo(Math.cos(a - .224) * (r + 4), Math.sin(a - .224) * (r + 4), x, y) : g.moveTo(x, y); } g.closePath(); };
const wax = g => { blob(g); g.fillStyle = wash(g, WAX, -44, -44, 88, 88); g.fill(); line(g, 2.8); g.beginPath(); g.arc(0, 0, 29, 0, 7); line(g, 2.4, 'rgba(70,16,10,.55)'); g.beginPath(); g.arc(-13, -15, 24, 3.4, 4.6); line(g, 3.4, 'rgba(255,226,200,.5)'); };
const half = s => g => { g.save(); g.beginPath(); g.moveTo(s * 70, -70); g.lineTo(JAG[0][0], -70); for (const p of JAG) g.lineTo(...p); g.lineTo(JAG[5][0], 70); g.lineTo(s * 70, 70); g.closePath(); g.clip(); wax(g); g.restore(); g.beginPath(); JAG.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); line(g, 3.4, INK); };
const LEFT = () => pic('stamp half l', 150, 150, half(-1), 1), RIGHT = () => pic('stamp half r', 150, 150, half(1), 1), WHOLE = () => pic('stamp wax', 150, 150, wax, 1);
const head = g => { rr(g, -8, -264, 16, 244, 6); g.fillStyle = wash(g, WOOD, -8, -264, 16, 244); g.fill(); line(g, 2.6); rr(g, -26, -34, 52, 16, 6); g.fillStyle = wash(g, '#8a5a30', -26, -34, 52, 16); g.fill(); line(g, 2.6); rr(g, -42, -20, 84, 22, 6); g.fillStyle = wash(g, BRASS, -42, -20, 84, 22); g.fill(); line(g, 2.8); g.beginPath(); g.moveTo(-32, -13); g.lineTo(18, -13); line(g, 2.4, 'rgba(255,244,206,.6)'); };
/** what the hand should do, played by itself: first a letter that is stamped, then one whose wax cracks */
function lesson(t) {
  const F = 800, len = F + 1700, stop = Math.floor(t / len) % 2 === 1, e = t % len - 500, crack = F * .4, lift = stop ? crack + 260 : F + 350, top = stop ? lift / F : 1, back = stop ? lift : F + 250;
  return { in: clamp((e + 500) / 250, 0, 1) * clamp((F + 1200 - e) / 200, 0, 1), finger: e < lift ? 1 : 0, pull: e < 0 ? 0 : e < lift ? clamp(e / 160, 0, 1) : 1 - clamp((e - lift) / 160, 0, 1), crack: stop && e > crack, gleam: 0, mark: !stop && e > F, fall: e < 0 ? 0 : e < back ? clamp(e / F, 0, 1) : top * (1 - clamp((e - back) / 260, 0, 1)) };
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
      /* a gleam passes over whole wax and is gone: as sudden as a crack, and of quite another shape */
      if (v.gleam) { g.save(); g.translate(X, Y); blob(g); g.clip(); const q = api.calm ? 0 : mix(-46, 46, v.gleam); g.rotate(.5); g.fillStyle = 'rgba(255,246,214,.9)'; g.fillRect(q - 11, -70, 22, 140); g.fillStyle = 'rgba(255,246,214,.5)'; g.fillRect(q + 16, -70, 7, 140); g.restore(); }
      if (v.mark) { g.globalAlpha = e * .9; shape(g, 'star', X, Y, 17, 'rgba(84,18,12,.75)', 2); } g.restore(); }
    /* the arm */
    rr(g, 30, 214, 22, 392, 7); g.fillStyle = wash(g, WOOD, 30, 214, 22, 392); g.fill(); line(g, 2.8); rr(g, 22, 598, 42, 16, 6); g.fillStyle = wash(g, BRASS, 22, 598, 42, 16); g.fill(); line(g, 2.6); rr(g, 24, 216, 214, 18, 7); g.fillStyle = wash(g, WOOD, 24, 216, 214, 18); g.fill(); line(g, 2.8);
    if (v.fall > .05) shade(g, X, SEAL + 4, 44, 7, .3 * v.fall); g.save(); g.beginPath(); g.rect(X - 60, 132, 120, 480); g.clip(); put(g, pic('stamp head', 110, 300, g => { g.translate(0, 134); head(g); }, 1), X, bottom - 134); g.restore();
    /* the handle in its slot */
    rr(g, X - 13, KNOB[1] - 26, 26, TRAVEL + 52, 13); g.fillStyle = '#4a2f1e'; g.fill(); line(g, 2.6); const y = KNOB[1] + pull; shade(g, X, y + 30, 36, 9, .45); disc(g, X, y, 35, 34, WOOD, 3); disc(g, X, y, 22, 21, BRASS, 2.4);
    if (v.ready && !v.pull) for (const s of [-1, 1]) arrow(g, X + s * 62, y + 26 + (api.calm ? 0 : Math.sin(now / 200) * 4), Math.PI / 2, 13);
  }
  /* what must be seen at night as by day is drawn over the dark: the edges of the parted wax */
  const over = (g, v) => { if (!api.night || v.in < 1 || !v.crack) return; g.save(); g.translate(X, Y); for (const s of [-1, 1]) { g.save(); g.translate(s * 10, s < 0 ? 3 : -2); g.rotate(s * .095); g.beginPath(); JAG.slice(1, 5).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); line(g, 3, '#ffe2a8'); g.restore(); } g.restore(); };
  const finger = (g, v) => { const y = KNOB[1] + v.pull * TRAVEL, u = 1 - v.finger; g.save(); g.globalAlpha = u ? .75 : .95; disc(g, X + 6 + u * 40, y + 6 - u * 34, u ? 17 : 21, u ? 17 : 21, '#fff3c8', 3); g.restore(); };
  return {
    on: { stamp() { bits.add(X, SEAL, 5, { v: 46, r: 3, grow: 1.3, life: .4, o: .35, col: ['#e8dcc0', '#cdb48a'] }); } },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      const { scr, L, GO } = W, v = scr === 'how' ? lesson(now - W.shown) : W.at(now); desk(g, v, now); if (scr === 'how') finger(g, v); P.light(g, now); over(g, v); bits.draw(g, dt);
      if (scr === 'how') { panel(g, 160, 84, word('how'), 19); button(g, { ...GO, t: word('go'), s: 21 }); return; }
      if (W.steps) { const [i, n] = W.steps; panel(g, 160, 84, [word('look'), ''], 19); for (let j = 0; j < n; j++) disc(g, X + ((n - 1) / 2 - j) * 24, 177, 6, 6, j < i ? BRASS : '#cdb48a', 1.8); }
      if (W.ph !== 'done' || v.in <= .5) return; const k = L.res === 'stamp' ? L.good === false ? 'broken' : '' : L.res, look = L.kind === 'look';
      if (k && !(look && k === 'held')) { board(g, X, 594, 236, 40, L.good === true ? '#2f6f5a' : L.good === false ? '#8a3d2c' : '#6a5240'); text(g, word('note')[k], X, 594, 18, '#fff8e4', { hold: 1 }); }
      if (!look && L.good !== null) tick(g, X + 122, Y - 66, 14, L.good);
    }
  };
};
