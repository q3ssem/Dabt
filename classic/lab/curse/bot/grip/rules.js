// The gripper of two rails. Rules alone. The board: X the last place of a load, P the last place of the carriage, car where it starts; rails: { fix, bites: [n], rests: [x], at, goal, hold: [fixed, sliding] }.
// A load is a notched bar at x: a jaw standing at place q can bite it when q - x is one of its bites. The fixed jaw stands at fix; the sliding jaws of both rails ride one carriage. goal is one of the rests.
// s = [carriage, x, fixed, sliding, x, fixed, sliding]. m = [rail, 0 or 1] opens or closes the fixed or the sliding jaw of that rail; m = ['s', place] drags the carriage there in one go.
// Whatever the sliding jaw holds rides along. Two jaws on one load stop the carriage. The last jaw opens only while the load is at a rest.
export const fresh = st => [st.car, ...st.rails.flatMap(r => [r.at, ...r.hold])];
export const why = (st, s, [a, b]) => {
  if (a === 's') {
    if (b === s[0]) return 'same';
    if (b < 0 || b > st.P) return 'end';
    for (let i = 0; i < st.rails.length; i++) { const [x, f, g] = s.slice(1 + 3 * i, 4 + 3 * i); if (f && g) return 'both'; if (g && (x + b - s[0] < 0 || x + b - s[0] > st.X)) return 'end'; }
    return null;
  }
  const r = st.rails[a], x = s[1 + 3 * a];
  if (s[2 + 3 * a + b]) return s[3 + 3 * a - b] || r.rests.includes(x) ? null : 'last';
  return r.bites.includes((b ? s[0] : r.fix) - x) ? null : 'bite';
};
export const apply = (st, s, [a, b]) => {
  const n = s.slice();
  if (a === 's') { n[0] = b; st.rails.forEach((_, i) => { if (s[3 + 3 * i]) n[1 + 3 * i] += b - s[0]; }); } else n[2 + 3 * a + b] ^= 1;
  return n;
};
export const moves = (st, s) => [...st.rails.flatMap((_, a) => [[a, 0], [a, 1]]), ...Array.from({ length: st.P + 1 }, (_, b) => ['s', b])].filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => st.rails.every((r, i) => s[1 + 3 * i] === r.goal);
export const key = s => s.join();
