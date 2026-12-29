// الفصل 9، أول عقدة: خيط واحد طرفاه معهما ومنتصفه عند الشقّ. تمرّ به ليان على أربعة أشياء بالترتيب، وتعقده عند كل واحد. ما يأخذه فادي ينقص مما عندها.
// need أقصر طول للعقدة مقيسًا في البيت، وslack ما يُسمح فوقه، ومنه ما عند فادي
export const KNOT = [{ id: 'letter', r: 'h', at: 'tea', need: 200, slack: 60 }, { id: 'watch', r: 'w', at: 'desk', need: 747, slack: 150 }, { id: 'ring', r: 'k', at: 'jug', need: 1110, slack: 150 }, { id: 'key', r: 'h', at: 'low', need: 905, slack: 62 }];
export const ANCHOR = [215, 228], STAND = 46;
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, n: 0, th: { L: [{ r: 'h', p: [[...ANCHOR]] }], F: [{ r: 'h', p: [[...ANCHOR]] }] }, from: 0, done: 0 });
export const size = (T, end) => { let n = 0; T.forEach((g, i) => { const P = i === T.length - 1 && end ? [...g.p, end] : g.p; for (let j = 1; j < P.length; j++) n += Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]); }); return n; };
/** طول ما بعد آخر عقدة: للكل عقدة خيطها */
export const budget = s => { const k = KNOT[s.n]; return k ? k.need + k.slack : 1e9; };
