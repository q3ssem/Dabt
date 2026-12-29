// الفصل 4، يمينك يساري: ستّ مرايا في الصالتين. تدير واحدة فتدور عند الآخر بالعكس. ضوء الشقّ يكشف نصف الصورة في كل بيت.
export const NODE = [[215, 330], [150, 330], [285, 330], [150, 500], [215, 500], [285, 500]], GOAL = { L: [215, 594], F: [398, 500] }, FROM = [215, 206], MISSING = 4, KEY = [0, 0, 0, 1, 1, 0];
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, v: [1, 0, 1, 1, 0, 1], cover: { L: [0, 1, 0, 1, 0, 0], F: [0, 0, 1, 0, 0, 1] }, set: 0, lit: 0, photo: { L: 0, F: 0 }, near: { L: 0, F: 0 }, done: 0 });
/** ميل المرآة في بيت: 0 هو / و1 هو \\ */
export const lean = (s, w, i) => w === 'L' ? s.v[i] : 1 - s.v[i];
export function trace(s, w) {
  let [x, y] = FROM, d = [0, 1]; const P = [[x, y]], G = GOAL[w];
  for (let n = 0; n < 24; n++) {
    let best = null, bd = 1e9; const see = ([a, b], i) => { const t = d[0] ? (a - x) * d[0] : (b - y) * d[1], off = d[0] ? b - y : a - x; if (t > 1 && Math.abs(off) < 1 && t < bd) { bd = t; best = i; } };
    NODE.forEach((q, i) => { if (i !== MISSING || s.set) see(q, i); }); see(G, 'goal');
    if (best === null) { P.push(d[0] ? [d[0] > 0 ? 416 : 14, y] : [x, d[1] > 0 ? 636 : 116]); return { P, hit: 0 }; } if (best === 'goal') { P.push(G); return { P, hit: 1 }; }
    [x, y] = NODE[best]; P.push([x, y]); if (s.cover[w][best]) return { P, hit: 0 }; d = lean(s, w, best) ? [d[1], d[0]] : [-d[1], -d[0]];
  } return { P, hit: 0 };
}
export function act(s0, w, id) {
  const s = structuredClone(s0), r = s.room[w], end = ev => { if (!s.lit && trace(s, 'L').hit && trace(s, 'F').hit) { s.lit = 1; ev = 'lit'; } return { s, ev }; };
  if (w === 'L' && r === 'w' && id === 'corner' && !s.set && !s.hand.L) { s.hand.L = 'mirror'; return { s, ev: 'mirror' }; } if (r !== 'h') return null;
  if (id[0] === 'm' && id.length === 2) { const i = +id[1]; if (i === MISSING && !s.set) { if (s.hand[w] !== 'mirror') return { why: 'gap' }; s.hand[w] = null; s.set = 1; return end('set'); } if (s.lit) return { why: 'still' }; if (s.cover[w][i]) { s.cover[w][i] = 0; return end('bare'); } s.v[i] = 1 - s.v[i]; return end('turn'); }
  if (id === 'photo' && s.lit && !s.photo[w]) { s.photo[w] = 1; s.hand[w] = w === 'L' ? 'photo_left' : 'photo_right'; return { s, ev: 'photo' }; }
  if (id === 'rift') { if (!s.photo[w]) return null; if (s.near[w]) return { why: 'other' }; s.near[w] = 1; if (s.near.L && s.near.F) s.done = 1; return { s, ev: s.done ? 'done' : 'near' }; }
  return null;
}
