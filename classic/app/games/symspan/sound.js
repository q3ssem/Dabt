// What is heard when something happens in the rules.
export default {
  lay(snd) { snd.wood(.5); },
  judged(snd) { snd.tone(660, 650, .16, 0, 'sine', .14); },
  no(snd) { snd.no(); },
  stone(snd, { i }) { snd.tone(392 + i * 44, 390 + i * 44, .5, 0, 'sine', .15); },
  touch(snd, { got }) { snd.tone(392 + got.length * 44, 390 + got.length * 44, .3, 0, 'sine', .15); }
};
