// What is heard when something happens in the rules.
export default {
  accept(snd) { snd.chime(4); },
  reject(snd) { snd.tone(180, 150, .22, 0, 'square', .06); },
  take(snd) { snd.tone(420, 560, .06, 0, 'triangle', .14); },
  mark(snd, { t }) { snd.tap(); snd.tone(t.a ? 660 : 330, t.a ? 650 : 320, .14, 0, 'sine', .12); },
  press(snd) { snd.wood(.8); }
};
