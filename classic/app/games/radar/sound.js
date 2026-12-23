// What is heard when something happens in the rules.
export default {
  blip(snd) { snd.tone(1180, 1160, .07, 0, 'sine', .05); },
  tick(snd) { snd.tone(760, 750, .05, 0, 'sine', .035); },
  bell(snd) { snd.tone(660, 640, .3, 0, 'sine', .14); },
  tap(snd) { snd.tap(); },
  hit(snd) { snd.tone(1300, 620, .16, 0, 'square', .04); }
};
