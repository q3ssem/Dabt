// What is heard when something happens in the rules. The crack itself is silent on purpose: an ear is quicker than an eye, and a phone's sound comes late.
export default {
  tap(snd) { snd.tap(); },
  pull(snd) { snd.air(500, 760, .08, 0, .1); },
  stamp(snd) { snd.wood(.95); snd.tone(330, 180, .16, 0, 'triangle', .2); },
  held(snd) { snd.tone(660, 780, .16, 0, 'sine', .14); },
  broken(snd) { snd.air(2400, 900, .12, .02, .2); },
  miss(snd) { snd.tone(240, 190, .14, 0, 'triangle', .16); },
  bell(snd) { snd.tone(1240, 1220, .5, 0, 'sine', .08); },
  end(snd) { snd.win(); }
};
