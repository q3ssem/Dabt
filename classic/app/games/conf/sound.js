// What is heard when something happens in the rules.
export default {
  show(snd) { snd.air(500, 1300, .2, 0, .16); },
  decide(snd) { snd.wood(.8); },
  next(snd) { snd.air(900, 1500, .3, 0, .16); },
  slide(snd, { s }) { snd.tone(300 + Math.abs(s) * 40, 300 + Math.abs(s) * 40, .03, 0, 'triangle', .1); }
};
