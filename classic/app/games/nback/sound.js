// What is heard when something happens in the rules.
const TONE = [1319, 880, 440, 330, 262, 1047, 587, 698];
export default {
  show(snd, { s }) { snd.tone(TONE[s.v], TONE[s.v] * .995, .4, 0, 'sine', .15); snd.tone(TONE[s.v] * 2, TONE[s.v] * 2, .2, 0, 'sine', .04); snd.wood(.3); },
  hit(snd, { q }) { snd.chime(3 + q); },
  no(snd) { snd.no(); }
};
