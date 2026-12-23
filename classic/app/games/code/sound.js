// What is heard when something happens in the rules.
const F = [523, 392, 659, 294];
export default {
  flash(snd, { c, T }) { snd.tone(F[c], F[c] * .99, T / 1000 + .1, 0, 'sine', .16); snd.tone(F[c] * 2, F[c] * 2, T / 1000, 0, 'sine', .04); },
  press(snd, { c }) { snd.tone(F[c], F[c] * .99, .2, 0, 'sine', .17); snd.tone(F[c] * 2, F[c] * 2, .12, 0, 'sine', .04); }
};
