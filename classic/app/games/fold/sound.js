// What is heard when something happens in the rules.
export default {
  crease(snd) { snd.air(1500, 700, .4, .1, .16); },
  punch(snd) { snd.wood(.9); snd.tone(900, 500, .05, 0, 'square', .05); },
  unfold(snd) { snd.air(600, 1600, .5, 0, .2); },
  tap(snd) { snd.tap(); }
};
