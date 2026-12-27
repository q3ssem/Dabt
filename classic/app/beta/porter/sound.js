// What is heard when something happens in the rules.
export default {
  fall(snd) { snd.wood(.7); snd.air(1100, 500, .18, .42, .14, .6); },
  tray(snd) { snd.wood(.9); },
  take(snd) { snd.tone(420, 560, .06, 0, 'triangle', .14); },
  set(snd) { snd.wood(.6); },
  back(snd) { snd.wood(.35); },
  grab(snd) { snd.air(500, 800, .1, 0, .12); },
  rope(snd) { snd.air(500, 1400, .2, 0, .22); snd.tone(1240, 1220, .5, .08, 'sine', .08); },
  open(snd) { snd.air(900, 2100, .26, .05, .2, .6); },
  no(snd) { snd.no(); }
};
