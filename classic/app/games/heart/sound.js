// The voices of the lighthouse machine: valves, oil, brass, the bell and the sea.
export default {
  valve() { this.air(1500, 2600, .16, 0, .09, 7); this.tone(310, 430, .13, 0, 'triangle', .07); this.tone(150, 110, .08, .1, 'triangle', .22); },
  glug(f = 0) { const v = 190 + f * 330; this.tone(v, v * 1.5, .085, 0, 'sine', .2); this.tone(v * .62, v * .9, .11, .02, 'sine', .12); this.air(500 + f * 500, 900 + f * 700, .06, .01, .05, 3); },
  suck() { this.air(700, 260, .22, 0, .16, 2); this.tone(240, 120, .14, .02, 'sine', .12); },
  clack() { this.tone(118, 74, .16, 0, 'triangle', .4); this.air(2400, 900, .05, 0, .3); this.tone(1480, 1400, .3, .01, 'sine', .045); this.tone(2210, 2130, .22, .01, 'sine', .03); },
  bell() { for (const t of [0, .26, .7, .96]) { this.tone(1318, 1310, .7, t, 'sine', .11); this.tone(2640, 2620, .4, t, 'sine', .05); this.tone(3950, 3900, .16, t, 'sine', .025); this.air(4200, 3000, .02, t, .1); } },
  steam() { this.air(5200, 2400, .7, 0, .2, .7); this.air(1500, 700, .5, .02, .08, .6); },
  radio(m, end) { this.air(2300, 1500, end, 0, .045, .4); this.air(900, 1300, end * .8, .1, .03, 2); for (const [p, q] of m) { this.tone(690, 690, q - p, p, 'sine', .13); this.tone(1380, 1378, q - p, p, 'sine', .02); } },
  rust() { this.tone(540, 760, .34, .02, 'sawtooth', .022); this.tone(548, 742, .34, .02, 'sine', .05); this.air(1900, 2700, .36, 0, .08, 5); this.tone(90, 70, .2, .3, 'triangle', .3); },
  squeak() { this.tone(980 + self.door.rnd() * 260, 1300, .07, 0, 'sine', .035); this.air(3200, 2400, .06, 0, .05, 3); },
  cog() { this.tone(150, 74, .13, 0, 'triangle', .46); this.air(1100, 380, .07, 0, .26); this.tone(860, 820, .12, .008, 'sine', .035); },
  latch() { this.tone(96, 58, .22, .02, 'triangle', .42); this.air(700, 220, .14, .02, .26); this.tone(860, 830, .22, .03, 'sine', .035); },
  tick() { this.tone(1850, 1500, .03, 0, 'triangle', .1); this.air(4200, 2600, .025, 0, .14); },
  creak(v = 1) { this.tone(92, 121, .34, 0, 'sawtooth', .02 * v + .008); this.air(420, 760, .32, 0, .05 * v, 6); },
  step() { this.tone(74, 46, .16, 0, 'sine', .3); this.air(260, 120, .1, 0, .1); },
  thunder() { this.air(120, 52, 1.9, .25, .2, .5); this.air(300, 80, .8, .2, .06, .5); },
  gears() { for (let i = 0; i < 9; i++) { this.air(1300 - i * 40, 600, .05, i * .13, .12); this.tone(150 + i * 9, 110 + i * 7, .06, i * .13, 'triangle', .13); } [262, 330, 392, 523].forEach((f, i) => this.tone(f, f, 1.5, .5 + i * .16, 'sine', .1)); },
  horn() { for (const [f, v] of [[98, .2], [147, .12], [196, .06]]) { this.tone(f, f * .985, 1.5, 0, 'triangle', v); this.tone(f * .985, f * .93, .5, 1.42, 'triangle', v * .7); } }
};
