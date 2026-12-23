// What is heard when something happens in the rules.
export default {
  no(snd) { snd.no(); },
  undo(snd) { snd.wood(.5); },
  placed(snd) { snd.wood(.9); },
  take(snd) { snd.tone(300, 420, .06, 0, 'triangle', .14); },
  fit(snd) { snd.wood(1); snd.air(700, 300, .06, 0, .2); },
  drop(snd) { snd.wood(.4); },
  tap(snd) { snd.tap(); },
  turn(snd) { snd.tap(); snd.air(900, 1500, .08, 0, .1); }
};
