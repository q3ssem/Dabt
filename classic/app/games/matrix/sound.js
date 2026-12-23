// What is heard when something happens in the rules.
export default {
  change(snd, { mine, a }) { snd.tap(); snd.tone(420 + mine[a] * 90, 400 + mine[a] * 90, .08, 0, 'triangle', .1); },
  fix(snd) { snd.wood(1); }
};
