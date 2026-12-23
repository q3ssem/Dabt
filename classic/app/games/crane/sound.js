// What is heard when something happens in the rules.
export default {
  swing(snd) { snd.air(300, 200, .3, 0, .12); },
  clank(snd) { snd.tone(300, 220, .1, 0, 'triangle', .25); snd.wood(.5); },
  no(snd) { snd.no(); },
  hoist(snd) { snd.tone(120, 150, .3, 0, 'sawtooth', .04); },
  land(snd) { snd.wood(1); snd.tone(88, 50, .2, 0, 'sine', .4); },
  undo(snd) { snd.wood(.5); }
};
