// What is heard when something happens in the rules.
export default {
  thread(snd) { snd.wood(.6); snd.tone(900, 700, .06, 0, 'triangle', .14); },
  take(snd) { snd.tone(500, 640, .05, 0, 'triangle', .12); }
};
