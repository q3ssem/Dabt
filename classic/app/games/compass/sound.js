// What is heard when something happens in the rules.
export default {
  cloth(snd) { snd.air(1200, 500, .3, 0, .2); },
  fix(snd) { snd.wood(.7); },
  turn(snd) { snd.tone(1500, 1200, .02, 0, 'triangle', .07); }
};
