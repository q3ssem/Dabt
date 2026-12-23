// What is heard when something happens in the rules.
export default {
  spark(snd) { snd.air(1600, 400, .5, 0, .25); },
  found(snd) { snd.air(500, 1700, .5, 0, .22); },
  e4(snd, { need, left }) { snd.chime(need - left); }
};
