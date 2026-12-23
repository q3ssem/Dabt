// What is heard when something happens in the rules.
export default {
  solved(snd, { lock }) { snd.chime(lock.size); },
  no(snd) { snd.no(); },
  tap(snd) { snd.tap(); },
  revealed(snd) { snd.chime(2); }
};
