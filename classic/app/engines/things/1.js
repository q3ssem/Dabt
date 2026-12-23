// things/1: the things that get hidden, sorted and remembered: their names and the colours each may have. No drawing here;
// paint/1/things.js draws them under the same keys.
const ALL = {
  key: ['مفتاح', ['gold', 'blue', 'red', 'green']],
  book: ['كتاب', ['green', 'red', 'blue', 'plum']],
  fish: ['سمكة', ['teal', 'red', 'gold', 'plum']],
  umbrella: ['مظلة', ['red', 'teal', 'plum', 'gold']],
  hat: ['قبعة', ['red', 'green', 'blue', 'gold']],
  ring: ['خاتم', ['blue', 'red', 'green', 'plum']],
  kite: ['طائرة ورقية', ['red', 'blue', 'green', 'gold']],
  ball: ['كرة', ['red', 'teal', 'gold', 'plum']],
  bird: ['عصفور', ['blue', 'red', 'gold', 'green']],
  cup: ['فنجان', ['blue', 'red', 'green', 'gold']],
  pot: ['صبّار', ['green', 'teal', 'plum', 'red']],
  apple: ['تفاحة', ['red', 'green', 'gold']],
  sock: ['جورب', ['blue', 'red', 'green', 'plum']],
  lantern: ['فانوس'],
  shell: ['صدفة'],
  dallah: ['دلّة'],
  watch: ['ساعة جيب'],
  glasses: ['نظارة'],
  pomegranate: ['رمّانة'],
  feather: ['ريشة'],
  candle: ['شمعة'],
  sandal: ['نعال'],
  drum: ['دُفّ'],
  oud: ['عود'],
  boat: ['قارب'],
  hourglass: ['ساعة رملية'],
  scissors: ['مقص'],
  bell: ['جرس'],
  letter: ['رسالة'],
  crown: ['تاج'],
  compass: ['بوصلة'],
  camera: ['كاميرا']
};
export const KINDS = Object.keys(ALL), COLOURED = KINDS.filter(k => ALL[k][1]), PLAIN = KINDS.filter(k => !ALL[k][1]);
export const hues = k => ALL[k][1], called = k => ALL[k][0], same = (a, b) => a && b && a.k === b.k && a.c === b.c;
/** the guests: what each face is made of. paint/1/faces.js draws them */
export const PEOPLE = [
  { s: 'm', head: 'shemagh', hc: '#fbf4ea', skin: 1, beard: 2, bc: 'black', brow: 1, nose: 1 }, { s: 'w', head: 'hijab', hc: '#3f8f8a', skin: 0, lash: 1, mouth: 1, eye: 1, trim: '#e8d9a8' }, { s: 'm', head: 'ghutra', skin: 2, beard: 4, bc: 'white', age: 2, nose: 4, brow: 1, body: '#e9dfc8' }, { s: 'w', head: 'shayla', hc: '#2f2a33', skin: 1, lash: 1, trim: '#d9a441', mark: 1 },
  { s: 'm', head: 'kufi', skin: 3, beard: 1, tash: 1, glasses: 2, body: '#7f9fb0', mouth: 1 }, { s: 'w', head: 'hijab', hc: '#c4705a', skin: 2, lash: 1, glasses: 1, nose: 1 }, { s: 'm', head: 'side', hair: 'brown', skin: 5, suit: '#a8362f', body: '#3d4d5c', nose: 2, eye: 2, bc: 'brown' }, { s: 'w', head: 'long', hair: 'red', skin: 0, lash: 1, body: '#5a955a', iris: '#3f7a5a', mouth: 1 },
  { s: 'm', head: 'turban', hc: '#d9a441', skin: 3, beard: 3, bc: 'black', brow: 1, body: '#8a4f86' }, { s: 'w', head: 'hijab', hc: '#8a4f86', skin: 1, age: 1, lash: 1, mouth: 2, eye: 2 }, { s: 'm', head: 'curly', skin: 4, body: '#e0a63c', mouth: 1, eye: 1, nose: 2, wide: 1 }, { s: 'm', head: 'ghutra', skin: 0, beard: 0, tash: 1, glasses: 3, bc: 'black', nose: 3 },
  { s: 'w', head: 'bun', hair: 'grey', skin: 5, age: 2, lash: 0, glasses: 2, body: '#4f8fa0', mouth: 0 }, { s: 'm', head: 'bald', skin: 2, beard: 3, bc: 'brown', body: '#4c8f5a', wide: 1, brow: 1 }, { s: 'm', head: 'cap', hc: '#3a73ad', skin: 1, body: '#c8452e', mouth: 1, bc: 'black', wide: 1 }, { s: 'w', head: 'shayla', hc: '#6d2f3f', skin: 3, lash: 1, trim: '#f1dfb4', mouth: 1, eye: 1 },
  { s: 'm', head: 'shemagh', hc: '#fbf4ea', skin: 3, beard: 3, bc: 'grey', age: 1, glasses: 1, nose: 3 }, { s: 'm', head: 'short', hair: 'black', skin: 1, beard: 2, bc: 'black', suit: '#3a73ad', body: '#5b4a42', eye: 1 }
];
