// What is heard when something happens in the rules.
export default {
  no(snd) { snd.no(); },
  go(snd) { snd.wood(.6); snd.tap(); },
  horn(snd) { snd.tone(196, 190, .7, 0, 'sawtooth', .06); snd.tone(147, 143, .7, 0, 'sawtooth', .05); },
  turn(snd) { snd.air(400, 700, .2, 0, .14); },
  crash(snd) { snd.tone(120, 60, .25, 0, 'triangle', .4); snd.air(700, 200, .3, 0, .35); },
  sail(snd) { snd.air(300, 620, .3, 0, .18); },
  buoy(snd, { got }) { snd.chime(got.size + 1); },
  undo(snd) { snd.wood(.4); },
  placed(snd) { snd.wood(.8); },
  take(snd) { snd.tone(300, 420, .06, 0, 'triangle', .14); },
  drop(snd) { snd.air(700, 400, .08, 0, .1); }
};
