// What is heard when something happens in the rules.
export default {
  note(snd, { f, v }) { snd.tone(f, f * .999, .9, 0, 'triangle', .26 * v); snd.tone(f * 2, f * 2, .5, 0, 'sine', .09 * v); snd.tone(f * 3.01, f * 3, .22, 0, 'sine', .04 * v); snd.air(1800, 900, .02, 0, .08 * v); }
};
