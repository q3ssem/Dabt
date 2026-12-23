// What is heard when something happens in the rules.
export default {
  turn(snd) { snd.tone(660, 650, .5, 0, 'sine', .14); snd.tone(523, 515, .6, .18, 'sine', .12); },
  tap(snd) { snd.tap(); },
  pour(snd) { snd.wood(.5); },
  take(snd) { snd.air(700, 1500, .3, 0, .16); snd.tone(420, 760, .25, 0, 'sine', .08); },
  settle(snd) { snd.tone(420, 560, .06, 0, 'triangle', .14); },
  e5(snd, { G }) { snd.chime(G.filter(q => q.ok).length); },
  no(snd) { snd.no(); }
};
