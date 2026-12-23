// What is heard when something happens in the rules.
export default {
  fire(snd, { late, ok }) { snd.tone(late ? 200 : 700, ok ? 1300 : 220, .3, 0, 'sawtooth', .05); snd.air(900, ok ? 3000 : 400, .3, 0, .2); }
};
