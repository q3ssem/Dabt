// What is heard when something happens in the rules.
export default {
  lift(s) { s.tone(300, 420, .07, 0, 'triangle', .14); },
  hang(s) { s.wood(.9); s.tone(82, 44, .34, .02, 'sine', .42); s.tone(2300, 1500, .07, .03, 'triangle', .03); s.tone(520, 380, .09, 0, 'triangle', .14); },
  drop(s) { s.wood(.5); }, placed(s) { s.wood(.8); }, back(s) { s.wood(.5); }, no(s) { s.no(); },
  groan(s, { force, pitch }) { s.tone(74 + pitch * 26, 58, .3, 0, 'sawtooth', .035 * force); s.air(260, 170, .26, 0, .07 * force); }
};
