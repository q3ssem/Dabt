// What is heard when something happens in the rules.
export default {
  sail(s) { s.tone(330, 300, .5, 0, 'sine', .12); s.air(300, 700, .8, 0, .16); },
  gust(s) { s.air(260, 900, 1.2, 0, .2); },
  knock(s, { hard }) { s.wood(Math.min(.5, hard / 420)); },
  halt(s) { s.tone(520, 500, .3, 0, 'sine', .14); },
  touch(s) { s.tap(); }
};
