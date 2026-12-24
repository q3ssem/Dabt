// الصندوق المائل: القواعد. s = { r: ربع الدورة مع الساعة, at: موضع كل قطعة في إطار الصندوق }
// المرحلة: walls خانات خشب، pieces مقاسات القطع (0 المفتاح)، glass رقم القارورة أو غائب، gate خانة البوابة و plate خانة زرها أو غائبتان، lock خانة القفل، mag خانة المغناطيس أو غائبة.
export const N = 7, SAFE = 3, G = [[0, 1], [1, 0], [0, -1], [-1, 0]];
export const cells = (st, i, p) => { const [w, h] = st.pieces[i], o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.push(p + y * N + x); return o; };
export const fresh = st => ({ r: 0, at: st.at.slice() });
/** البوابة مفتوحة ما دامت قطعة مستقرة على الزر، أو واقفة في البوابة نفسها */
export const opened = (st, at) => st.gate === undefined || at.some((p, i) => cells(st, i, p).some(c => c === st.plate || c === st.gate));
/** المغناطيس يجذب الأثقال وحدها: لا المفتاح الذهبي ولا القارورة */
export const iron = (st, i) => i > 0 && i !== st.glass;
export const onMag = (st, at) => st.mag === undefined ? [] : at.map((p, i) => i).filter(i => iron(st, i) && cells(st, i, at[i]).includes(st.mag));
/** يسقط كل شيء معًا خانة بعد خانة حتى يستقر. يعيد مسافة سقوط كل قطعة.
 * free: ما بدأ الدورة على المغناطيس فتركه. held: ما التقطه المغناطيس وهو ينزلق في هذه الدورة، فيبقى معلّقًا حتى التالية */
export function fall(st, at, r, open = true, free = onMag(st, at), held = new Set()) {
  const [dx, dy] = G[r], n = at.length, pos = at.slice(), dist = at.map(() => 0);
  for (;;) { const own = new Map(); pos.forEach((p, i) => cells(st, i, p).forEach(c => own.set(c, i))); const stuck = new Set(onMag(st, pos).filter(i => !free.includes(i))); stuck.forEach(i => held.add(i)); const hold = pos.map((p, i) => cells(st, i, p).map(c => { const x = c % N + dx, y = (c / N | 0) + dy, q = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || st.walls.includes(q) || !open && q === st.gate) return -1; const o = own.get(q); return o === undefined || o === i ? -2 : o; }).filter(o => o !== -2));
    for (let ch = true; ch;) { ch = false; for (let i = 0; i < n; i++) if (!stuck.has(i) && hold[i].some(o => o === -1 || stuck.has(o))) { stuck.add(i); ch = true; } }
    if (stuck.size === n) return { at: pos, dist, held: [...held] }; for (let i = 0; i < n; i++) if (!stuck.has(i)) { pos[i] += dy * N + dx; dist[i]++; } }
}
/** ربع دورة على مراحل: تسقط القطع والبوابة على حالها، فإن انفتحت بعد الاستقرار تابع ما فوقها السقوط */
export function turn(st, s, m) {
  const r = (s.r + m) % 4, steps = []; const free = onMag(st, s.at), held = new Set(); let at = s.at, open = opened(st, at), broke = false;
  for (;;) { const f = fall(st, at, r, open, free, held); steps.push({ from: at, ...f, open }); if (st.glass !== undefined && f.dist[st.glass] > SAFE) { broke = true; break; } at = f.at; const o = opened(st, at), was = open; open = o; if (!o || was) break; }
  return { r, at, steps, broke, held: [...held] };
}
/** m: 1 مع الساعة، 3 عكسها. null إن انكسرت القارورة */
export const apply = (st, s, m) => { const t = turn(st, s, m); return t.broke ? null : { r: t.r, at: t.at }; };
export const moves = (st, s) => [1, 3].map(m => ({ m, s: apply(st, s, m) })).filter(x => x.s);
export const won = (st, s) => s.at[0] === st.lock;
export const key = s => s.at.reduce((a, p) => a * 49 + p, s.r);
