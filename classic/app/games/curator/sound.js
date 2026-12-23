// What is heard when something happens in the rules.
export default {
  no(snd) { snd.no(); },
  undo(snd) { snd.wood(.5); },
  placed(snd) { snd.wood(.8); },
  take(snd) { snd.tone(420, 560, .06, 0, 'triangle', .14); },
  tap(snd) { snd.tap(); },
  put(snd, { over }) { snd.wood(over >= 0 ? .8 : .4); }
};
