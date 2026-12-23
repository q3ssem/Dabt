// What is heard when something happens in the rules.
export default {
  fell(snd) { snd.wood(.4); },
  flip(snd) { snd.wood(.7); snd.tone(880, 860, .2, 0, 'sine', .1); },
  swipe(snd) { snd.air(500, 1300, .14, 0, .2); },
  take(snd) { snd.tone(660, 700, .08, 0, 'triangle', .16); },
  no(snd) { snd.no(); }
};
