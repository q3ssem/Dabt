// What is heard when something happens in the rules.
export default {
  begin(snd) { snd.tone(520, 500, .3, 0, 'sine', .14); },
  show(snd, { i }) { snd.tone(700 + i * 40, 690 + i * 40, .1, 0, 'triangle', .1); },
  hit(snd, { k }) { snd.tone(523 * 1.122 ** k, 520 * 1.122 ** k, .3, 0, 'sine', .16); }
};
