// The written way is legal by the very rules of the game and brings everybody home within the fuel; the fuel is the shortest way and four steps more.
import * as R from './rules.js'; import stages from './stages.js'; import text, { CARDS } from './text.js';
export default ok => {
  stages.forEach((st, i) => { const name = `المرحلة ${i + 1}`; let s = R.fresh(st), fine = !R.won(st, s); st.sol.forEach((m, k) => { if (!fine) return; fine = R.moves(st, s).some(x => JSON.stringify(x.m) === JSON.stringify(m)); if (!fine) return; s = R.apply(st, s, m); fine = R.won(st, s) === (k === st.sol.length - 1); });
    ok(fine && st.sol.length <= st.par, `${name}: الحل المكتوب`); ok(st.par === st.sol.length + 4, `${name}: الوقود ${st.par} والطريق ${st.sol.length}`); ok(st.city === Math.floor(i / 5) + 1, `${name}: المكان`); });
  ok(stages.length === 30 && new Set(stages.map(st => JSON.stringify(st))).size === 30, 'ثلاثون مرحلة مختلفة'); ok(CARDS.length === 6 && !!text.title, 'ستة أماكن');
};
