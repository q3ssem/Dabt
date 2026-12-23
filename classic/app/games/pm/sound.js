// What is heard when something happens in the rules.
export default {
  birdLands(snd) { snd.tone(2400, 1900, .1, 0, 'sine', .06); snd.tone(2600, 2100, .1, .14, 'sine', .05); },
  simmer(snd) { snd.tone(1500, 1540, .2, 0, 'sine', .018); },
  take(snd) { snd.tone(420, 560, .06, 0, 'triangle', .14); },
  cover(snd) { snd.air(900, 1500, .12, 0, .1); },
  kettleOff(snd) { snd.air(1800, 300, .4, 0, .2); },
  empty(snd) { snd.tone(700, 660, .1, 0, 'sine', .1); },
  birdOff(snd) { snd.tone(1800, 2600, .12, 0, 'sine', .1); snd.tone(2200, 3000, .12, .1, 'sine', .08); },
  oven(snd) { snd.tone(980, 960, .4, 0, 'sine', .07); },
  start(snd) { snd.wood(.8); },
  put(snd) { snd.wood(.7); },
  basket(snd) { snd.wood(.6); snd.air(500, 260, .08, 0, .14); },
  no(snd) { snd.no(); }
};
