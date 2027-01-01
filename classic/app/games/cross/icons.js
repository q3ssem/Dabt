// the painted signs of the lists, in one picture of seven by three
const AT = { place: 0, pair: 6, amb: 7, two: 8, rain: 9, day: 10, endless: 11, ramadan: 12, moon: 17, cross: 18, rush: 19 };
export const icon = (n, k = 0) => { const i = AT[n] + k; return `<i class="ic" style="background-position:${i % 7 * 100 / 6}% ${Math.floor(i / 7) * 50}%"></i>`; };
