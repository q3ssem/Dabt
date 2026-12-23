// The rules played without a screen: every level gives a fair round.
import rules from './rules.js';
export default ok => {
  let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; let knocks = 0, worst = 1e9, stray = 0, rounds = 0, right = 0;
  for (let lv = 1; lv <= rules.max; lv++) for (const body of [{ r: 66, tall: 1.25 }, { r: 58, tall: 1 }]) {
    const later = [], run = { lv, mark(v) { rounds++; right += v; return true; } }, W = rules.create(null, { run, rnd, emit: n => { knocks += n === 'knock'; }, hud() {}, word() {}, wake() {}, say() {}, buzz() {}, later: (ms, f) => later.push(f) }); Object.assign(W.body, body); W.begin();
    const hot = W.boats.filter(b => b.hot).length; ok(hot === W.k && W.n > W.k * 1.5, `المستوى ${lv}: العدد`); for (let i = 0; i < W.boats.length; i++) for (let j = 0; j < i; j++) worst = Math.min(worst, Math.hypot(W.boats[i].x - W.boats[j].x, W.boats[i].y - W.boats[j].y) / W.small);
    for (let t = 0; t < 900 && W.phase !== 'pick'; t++) { W.step(1 / 60, false); for (const b of W.boats) stray = Math.max(stray, 38 - b.x, b.x - 392, 230 - b.y, b.y - 722); } ok(W.phase === 'pick', `المستوى ${lv}: لم يصل إلى الاختيار`);
    for (let i = 0; i < 9 && W.phase === 'pick'; i++) { const [x, y] = W.probe().tap; W.down(x, y); W.up(x, y); W.step(1 / 60, false); } ok(W.phase === 'end', `المستوى ${lv}: الجواب الصحيح لم يُقبل`);
  }
  ok(right === rounds, 'كل جواب صحيح يُحسب صحيحًا'); ok(worst > 80, 'لا قارب فوق قارب في البداية'); ok(stray < 1, 'لا قارب يخرج من البحر'); ok(knocks > 50, 'القوارب تتصادم');
};
