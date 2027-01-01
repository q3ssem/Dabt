// The written way is legal by the very rules of the game and brings everybody home within the fuel and in time; the city is one piece.
import * as R from './rules.js'; import stages from './stages.js'; import text, { CARDS } from './text.js'; import CITY, { gas, shops } from './city.js';
export default ok => {
  const S = new Set([0]); for (const p of S) for (const q of CITY.g[p]) S.add(q); ok(S.size === CITY.P.length, 'المدينة متصلة'); ok(gas.length === 5 && shops.length === 6 && [...gas, ...shops].every(p => CITY.wait[p]), 'المحطات والمحلات');
  stages.forEach((st, i) => { const name = `الوردية ${i + 1}`; let s = R.fresh(st), fine = !R.won(st, s); st.sol.forEach((m, k) => { if (!fine) return; fine = R.moves(st, s).some(x => x.m === m); if (!fine) return; s = R.apply(st, s, m); fine = R.won(st, s) === (k === st.sol.length - 1); });
    ok(fine && st.par === st.sol.length, `${name}: الحل المكتوب`); ok(st.a.every((p, k) => CITY.wait[p] && CITY.home[st.b[k]] && (!!st.box?.[k] === shops.includes(p))), `${name}: الأماكن`); ok(st.a.filter((_, k) => !st.box?.[k]).length <= 5, `${name}: الركاب`); });
  ok(stages.length === 30, 'ثلاثون وردية'); ok(CARDS.length === 6 && !!text.title, 'ستة أماكن');
};
