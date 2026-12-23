// What is heard when something happens in the rules.
export default {
  turn(snd) { snd.air(300, 500, .3, 0, .16); snd.tone(110, 90, .2, 0, 'triangle', .12); },
  no(snd) { snd.no(); },
  chip(snd) { snd.tone(1900, 1400, .04, 0, 'square', .04); snd.air(2600, 900, .12, 0, .3); snd.wood(.6); },
  undo(snd) { snd.wood(.6); },
  hinted(snd) { snd.wood(1); }
};
