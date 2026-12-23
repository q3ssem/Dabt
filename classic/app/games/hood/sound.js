// What is heard when something happens in the rules.
export default {
  wind(snd) { snd.air(240, 900, 1.3, 0, .42, .7); snd.air(500, 1500, .9, .25, .2, .8); },
  take(snd) { snd.tone(420, 560, .06, 0, 'triangle', .14); },
  settle(snd, { tray }) { snd.wood(.8); snd.chime(tray.filter(q => q.done).length); },
  no(snd) { snd.no(); }
};
