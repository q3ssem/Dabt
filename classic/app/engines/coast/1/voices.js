// coast/1: voices the coast puzzles share, laid over the synthesiser.
import { snd } from '../../sound/1.js';
Object.assign(snd, {
  wood(v = 1) { this.tone(196, 96, .12, 0, 'triangle', .36 * v); this.tone(640, 420, .035, 0, 'triangle', .1 * v); this.air(1100, 420, .06, 0, .2 * v); },
  rock(v = 1) { this.air(1900, 520, .07, 0, .34 * v); this.tone(150, 84, .1, 0, 'triangle', .3 * v); this.air(1200, 300, .28, .03, .2 * v, .5); },
  sand(v = 1) { this.air(2400, 700, .3, 0, .2 * v, .5); this.tone(110, 78, .12, 0, 'sine', .26 * v); },
  swell() { this.air(260, 620, .5, 0, .13, .5); this.air(620, 240, .55, .32, .1, .5); },
  tap(n = 0, v = 1) { const f = 620 * 2 ** (n % 8 / 14); this.tone(f, f * .72, .05, 0, 'triangle', .2 * v); this.tone(f * 2.7, f * 2.2, .025, 0, 'sine', .07 * v); this.air(2700, 1400, .035, 0, .2 * v); },
  chime(n = 0, v = 1) { const f = [523, 587, 659, 784, 880, 988, 1175][n % 7]; this.tone(f, f, .5, 0, 'sine', .16 * v); this.tone(f * 2.01, f * 2, .34, 0, 'sine', .07 * v); this.tone(f * 3.98, f * 3.95, .12, 0, 'sine', .035 * v); },
  hinge(open) { this.air(open ? 900 : 1300, open ? 1500 : 700, .12, 0, .13, 3); this.tone(open ? 210 : 260, open ? 250 : 170, .1, 0, 'triangle', .14); this.tone(180, 110, .07, open ? .16 : .13, 'triangle', .28); this.air(1000, 500, .05, open ? .16 : .13, .16); },
  strain() { this.tone(150, 212, .14, 0, 'sawtooth', .035); this.air(700, 1300, .16, 0, .12, 2); },
  glass() { this.tone(1250, 1180, .16, 0, 'sine', .16); this.tone(2600, 2500, .08, 0, 'sine', .05); this.air(3000, 2200, .05, 0, .12); },
  glide(len) { this.air(420, 1000, Math.max(.16, len), 0, .24, .6); this.air(1500, 2600, Math.max(.14, len * .8), .02, .06, .8); },
  bump() { this.tone(170, 90, .13, 0, 'triangle', .42); this.air(700, 300, .09, 0, .25); },
  rope(n) { const f = 196 * 2 ** ((n % 12) / 16); this.air(1300 + n % 5 * 120, 800, .07, 0, .16, 1.6); this.tone(f, f * .94, .06, 0, 'triangle', .1); },
  knot() { this.strain(); this.wood(.8); this.tone(392, 392, .22, .07, 'triangle', .15); this.tone(587, 587, .32, .15, 'triangle', .14); },
  hop() { this.tone(340, 560, .11, 0, 'sine', .24); this.air(900, 400, .12, .16, .22); },
  splash() { this.air(900, 260, .3, 0, .42, .5); this.tone(260, 120, .2, 0, 'sine', .2); },
  pearl() { [988, 1319, 1568].forEach((f, i) => this.tone(f, f, .24, i * .07, 'sine', .16)); },
  stone() { this.tone(820, 610, .05, 0, 'triangle', .22); this.air(2600, 1500, .035, 0, .26); },
  shutter() { this.tone(230, 170, .08, 0, 'triangle', .34); this.air(1200, 700, .07, 0, .22); },
  slab() { this.air(420, 260, .16, 0, .42, .6); this.tone(150, 110, .12, .06, 'triangle', .3); },
  no() { this.tone(300, 210, .18, 0, 'triangle', .28); },
  win() { [523, 659, 784, 1047].forEach((f, i) => { this.tone(f, f, .5, i * .11, 'triangle', .24); this.tone(f * 2, f * 2, .3, i * .11, 'sine', .06); }); }
});
export { snd };
