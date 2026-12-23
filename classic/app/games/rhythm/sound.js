// What is heard when something happens in the rules.
export default {
  drum(snd) { snd.tone(170, 62, .26, 0, 'sine', .5); snd.air(700, 260, .06, 0, .3); },
  bell(snd) { snd.tone(1175, 1168, .7, 0, 'sine', .2); snd.tone(2790, 2770, .4, 0, 'sine', .06); },
  clap(snd) { snd.tone(760, 700, .12, 0, 'triangle', .22); snd.tone(1890, 1850, .16, 0, 'square', .03); snd.air(3600, 2400, .04, 0, .25); }
};
