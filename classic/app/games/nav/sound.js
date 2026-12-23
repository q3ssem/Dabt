// What is heard when something happens in the rules.
export default {
  drive(snd) { snd.air(260, 420, .26, 0, .2, 1.2); snd.tone(74, 96, .26, 0, 'sawtooth', .05); }
};
