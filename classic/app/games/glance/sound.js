// What is heard when something happens in the rules.
export default {
  blink(snd) { snd.tone(900, 890, .04, 0, 'sine', .07); },
  tap(snd) { snd.tap(); }
};
