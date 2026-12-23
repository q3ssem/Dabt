// Every stage is hung by its own answer and must come to rest; the wrong way round it must not.
import rules from './rules.js';
export default ok => {
  rules.stages.forEach((st, i) => {
    let won = 0; const W = rules.create(st, { emit() {}, rnd: () => .5, wake() {}, buzz() {}, say() {}, calm: false, win: n => { won = n; } });
    for (let g = 0; g < 20; g++) { const p = W.probe(); if (!p) break; W.down(...p.drag[0]); W.move(...p.drag[1]); W.up(); for (let t = 0; t < 90; t++) W.step(1 / 60); } for (let t = 0; t < 1500 && !won; t++) W.step(1 / 60);
    ok(won === 3, `المرحلة ${i + 1}: الحل لا يوصل إلى التوازن`); ok(st.box.length === st.sol.length, `المرحلة ${i + 1}: عدد الصناديق`);
  }); ok(rules.stages.length === 30, 'ثلاثون مرحلة'); ok(new Set(rules.stages.map(s => JSON.stringify(s))).size === 30, 'لا مرحلة مكررة');
};
