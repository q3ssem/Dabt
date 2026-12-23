// What is heard when something happens in the rules.
export default {
  fold(snd) { snd.air(1400, 500, .22, 0, .2); },
  take(snd) { snd.tone(420, 560, .06, 0, 'triangle', .14); },
  set(snd) { snd.wood(.8); }
};
