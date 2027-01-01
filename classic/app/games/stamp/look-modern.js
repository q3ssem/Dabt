// The postal stamp: a letter lies under a brass stamp. Once the hand has begun, the wax may crack, and then the stamp must not fall.
// Gebti's R72: an old post office, six letters, the wax whole and parted, and the stamp on its arm. It reads the rules and changes nothing in them.
import { clamp, ease, mix } from '../../engines/math/1.js';
import { pic, put, text, place, line, disc, shade, tick, arrow, INK } from '../../engines/paint/1/play.js';
import { art, board, button, ground } from '../../engines/hand/1.js';
import { props, piece } from '../../engines/props/1.js';
import { KNOB, TRAVEL } from './rules.js';
const [A] = await Promise.all([art('bg', 'bg-n', 'cover', 'cover-n', 'letters', 'wax', 'arm', 'ring', 'head', 'handle'), props('paper')]);
const BRASS = '#d0963c', X = 215, Y = 478, HIGH = 290, SEAL = Y + 6, WAX = 92 * 512 / 380;
/** a part of a picture, made once at the size the screen shows, so that a frame only lays it down */
const part = (key, i, sx, sy, sw, sh, w, h) => pic(`r72 ${key} ${w.toFixed(1)}`, w, h, g => { g.imageSmoothingQuality = 'high'; g.drawImage(i, sx, sy, sw, sh, -w / 2, -h / 2, w, h); }, 1);
/** one cell of a sheet, its middle at x, y, w points wide, turned by turn */
const cell = (g, n, c, r, cols, rows, x, y, w, turn = 0) => { const i = A[n], a = i.width / cols, b = i.height / rows; put(g, part(`${n}${c},${r}`, i, c * a, r * b, a, b, w, w * b / a), x, y, 1, turn); }, whole = (g, n, x, y, w, h) => put(g, part(n, A[n], 0, 0, A[n].width, A[n].height, w, h), x + w / 2, y + h / 2);
/** what the hand should do, played by itself: first a letter that is stamped, then one whose wax cracks */
function lesson(t) {
  const F = 800, len = F + 1700, stop = Math.floor(t / len) % 2 === 1, e = t % len - 500, crack = F * .4, lift = stop ? crack + 260 : F + 350, top = stop ? lift / F : 1, back = stop ? lift : F + 250;
  return { in: clamp((e + 500) / 250, 0, 1) * clamp((F + 1200 - e) / 200, 0, 1), finger: e < lift ? 1 : 0, pull: e < 0 ? 0 : e < lift ? clamp(e / 160, 0, 1) : 1 - clamp((e - lift) / 160, 0, 1), crack: stop && e > crack, gleam: 0, mark: !stop && e > F, fall: e < 0 ? 0 : e < back ? clamp(e / F, 0, 1) : top * (1 - clamp((e - back) / 260, 0, 1)) };
}
/** the head of the first page */
export const cover = (c, night) => { const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(A[night ? 'cover-n' : 'cover'], 0, 0, c.width, c.height); };
export default (api, W) => {
  const { bits } = api, word = api.word; let paper = 0, was = null;
  const P = place((g, V) => { g.imageSmoothingQuality = 'high'; ground(g, api.night ? A['bg-n'] : A.bg, V); }, { dusk: '#ab9f9a', glowUp: false, rays: false, windows: false, dress() {}, lamps: () => [[215, 470, 260, .46, '#f6e2c4'], [215, 690, 220, .3, '#f6e2c4'], [400, 230, 170, .2, '#f6e2c4']] });
  const panel = (g, y, h, lines, size = 19) => { piece(g, 'paper', X, y, 396, h); lines.forEach((t, i) => text(g, t, X, y + (i - (lines.length - 1) / 2) * size * 1.5, size, INK, { hold: 1 })); };
  /** the wax: whole, stamped, or parted in two */
  const seal = (g, v) => {
    if (v.crack) { cell(g, 'wax', 0, 1, 2, 2, X - 9, Y + 3, WAX, -.09); cell(g, 'wax', 1, 1, 2, 2, X + 9, Y - 2, WAX, .1); return; } cell(g, 'wax', v.mark ? 1 : 0, 0, 2, 2, X, Y, WAX);
    /* a gleam passes over whole wax and is gone: as sudden as a crack, and of quite another shape */
    if (v.gleam) { g.save(); g.beginPath(); g.arc(X, Y, 43, 0, 7); g.clip(); g.translate(X, Y); const q = api.calm ? 0 : mix(-46, 46, v.gleam); g.rotate(.5); g.fillStyle = 'rgba(255,246,214,.9)'; g.fillRect(q - 11, -70, 22, 140); g.fillStyle = 'rgba(255,246,214,.5)'; g.fillRect(q + 16, -70, 7, 140); g.restore(); }
  };
  /** the desk itself, from the plain numbers of v */
  function desk(g, v, now) {
    const pull = v.pull * TRAVEL, bottom = mix(HIGH, SEAL, v.fall); if (W.L !== was) { was = W.L; paper = (paper + 1 + Math.floor(now / 7) % 4) % 6; }
    if (v.in > 0) { const e = ease(v.in); g.save(); g.globalAlpha = e; g.translate((1 - e) * 26, 0); shade(g, X, Y + 97, 152, 9, .42); cell(g, 'letters', paper % 2, paper >> 1, 2, 3, X, Y, 306); seal(g, v); g.restore(); }
    /* the arm, 1024 by 1792 at a quarter: its ring is at 852, 153. The stem goes through the ring, and the near rim of the ring before it */
    shade(g, 42, 614, 24, 6, .4); whole(g, 'arm', X - 213, 190, 256, 448); if (v.fall > .05) shade(g, X, SEAL + 4, 44, 7, .3 * v.fall); whole(g, 'head', X - 64, bottom - 292, 128, 320); whole(g, 'ring', X - 28, 212.5, 56, 36);
    /* the handle in its slot */
    const H = A.handle, c = H.width / 3, y = KNOB[1] + pull; put(g, part('track', H, c * 201 / 512, c * 21 / 512, c * 110 / 512, c * 470 / 512, 28, TRAVEL + 56), X, KNOB[1] + TRAVEL / 2); shade(g, X, y + 31, 34, 8, .45); cell(g, 'handle', v.pull > .05 ? 2 : 1, 0, 3, 1, X, y, 72 * 512 / 290);
    if (v.ready && !v.pull) for (const s of [-1, 1]) arrow(g, X + s * 62, y + 26 + (api.calm ? 0 : Math.sin(now / 200) * 4), Math.PI / 2, 13);
  }
  const finger = (g, v) => { const y = KNOB[1] + v.pull * TRAVEL, u = 1 - v.finger; g.save(); g.globalAlpha = u ? .75 : .95; disc(g, X + 6 + u * 40, y + 6 - u * 34, u ? 17 : 21, u ? 17 : 21, '#fff3c8', 3); g.restore(); };
  return {
    on: { stamp() { bits.add(X, SEAL, 5, { v: 46, r: 3, grow: 1.3, life: .4, o: .35, col: ['#e8dcc0', '#cdb48a'] }); } },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      const { scr, L, GO } = W, v = scr === 'how' ? lesson(now - W.shown) : W.at(now); desk(g, v, now); if (scr === 'how') finger(g, v); P.light(g, now); bits.draw(g, dt);
      if (scr === 'how') { panel(g, 182, 74, word('how'), 19); button(g, { ...GO, t: word('go'), s: 21 }); return; }
      if (W.steps) { const [i, n] = W.steps; panel(g, 182, 74, [word('look'), ''], 19); for (let j = 0; j < n; j++) disc(g, X + ((n - 1) / 2 - j) * 24, 197, 6, 6, j < i ? BRASS : '#cdb48a', 1.8); }
      if (W.ph !== 'done' || v.in <= .5) return; const k = L.res === 'stamp' ? L.good === false ? 'broken' : '' : L.res, look = L.kind === 'look';
      if (k && !(look && k === 'held')) { board(g, X, 594, 236, 40, L.good === true ? '#2f6f5a' : L.good === false ? '#8a3d2c' : '#6a5240'); text(g, word('note')[k], X, 594, 18, '#fff8e4', { hold: 1 }); }
      if (!look && L.good !== null) tick(g, X + 122, Y - 66, 14, L.good);
    }
  };
};
