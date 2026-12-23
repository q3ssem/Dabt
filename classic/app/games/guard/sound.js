// What is heard when something happens in the rules.
export default {
  redOn(snd) { snd.tone(330, 320, .3, 0, 'square', .05); },
  honk(snd) { snd.tone(392, 380, .25, 0, 'sawtooth', .06); snd.tone(494, 480, .25, 0, 'sawtooth', .05); },
  bell(snd) { snd.tone(880, 860, .4, 0, 'sine', .15); snd.tone(1318, 1300, .4, .12, 'sine', .1); },
  tap(snd) { snd.tap(); },
  lift(snd) { snd.wood(.8); snd.tone(210, 420, .2, 0, 'sawtooth', .03); }
};
