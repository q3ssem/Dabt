// What is heard when something happens in the rules.
/** a door, a curtain, a pot, a book: each place opens and closes with the sound of what it is made of */
const NOISE = {
  door: (s, o) => { s.air(o ? 700 : 1200, o ? 1500 : 600, .16, 0, .1, 5); s.tone(o ? 190 : 240, o ? 262 : 170, .15, 0, 'sawtooth', .018); if (!o) s.wood(.8); else s.tone(520, 380, .04, 0, 'triangle', .12); },
  cloth: (s, o) => { s.air(o ? 900 : 1500, o ? 2100 : 700, .26, 0, .2, .6); }, soft: (s, o) => { s.air(420, 200, .16, 0, .26, .6); if (!o) s.tone(110, 70, .12, 0, 'sine', .22); },
  metal: (s, o) => { s.tone(o ? 1240 : 980, o ? 1220 : 960, .5, 0, 'sine', .07); s.tone(o ? 2310 : 1880, 1860, .3, 0, 'sine', .03); if (!o) { s.tone(150, 92, .1, 0, 'triangle', .3); s.air(2400, 1200, .05, 0, .16); } },
  slide: (s, o) => { s.air(o ? 500 : 900, o ? 1000 : 420, .2, 0, .22, .9); s.wood(o ? .4 : .9); }, clay: (s, o) => { s.tone(o ? 640 : 520, o ? 600 : 430, .16, 0, 'triangle', .14); s.air(2200, 1200, .06, 0, .16); },
  lid: (s, o) => { s.air(800, 1300, .12, 0, .12, 3); s.wood(o ? .5 : 1); }, book: s => { s.wood(.6); s.air(1800, 900, .12, .03, .14); }, fridge: (s, o) => { s.air(o ? 300 : 700, o ? 900 : 240, .18, 0, .26, .7); s.tone(o ? 130 : 150, 84, .12, 0, 'triangle', .3); }
};
export default {
  step(snd) { snd.tone(92, 58, .1, 0, 'sine', .2); snd.air(420, 180, .06, 0, .1); },
  place(snd, { s, v }) { NOISE[s.d.snd](snd, v); },
  put(snd) { snd.tone(700, 520, .08, 0, 'triangle', .14); },
  nightfall(snd) { snd.tone(196, 174, .5, 0, 'sine', .13); snd.tone(196, 165, .7, .62, 'sine', .13); },
  dawn(snd) { snd.tone(392, 392, .5, .1, 'sine', .1); snd.tone(523, 523, .7, .35, 'sine', .1); },
  snuff(snd) { snd.no(); snd.air(900, 240, .3, .1, .16); },
  no(snd) { snd.no(); },
  putTap(snd) { snd.tone(700, 520, .08, 0, 'triangle', .16); snd.tap(); },
  right(snd, { at }) { snd.chime(at); },
  chime(snd, { found }) { snd.chime(found); },
  fly(snd, { n }) { snd.tone(880 + n * 60, 1320 + n * 60, .16, 0, 'sine', .13); },
  take(snd) { snd.tone(420, 560, .06, 0, 'triangle', .14); },
  tap(snd) { snd.tap(); }
};
