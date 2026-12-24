// قبل الموعد: قواعد الفصول الستة، ولكل فصل نوع لعب في K والمرحلة تحدده بـ kind. بيت واحد 7×9 وفيه ليان (0) وفادي (1).
// النقلة [من، الاتجاه، الخطوات]. من: 0 ليان، 1 فادي، 2 الاثنان معًا، 3 مناولة. الاتجاهات: 0 فوق، 1 يمين، 2 تحت، 3 يسار
// المرحلة: walls خانات لا تُدخل، items [صاحبه، الخانة، الاسم]، goal [خانة ليان، خانة فادي]. الحالة: w الموضعان، k بتات ما وُجد
export const W = 7, H = 9, A = W * H, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const go = (c, d) => { const x = c % W + DX[d], y = (c / W | 0) + DY[d]; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
const X = c => c % W, Y = c => c / W | 0, wide = (a, b) => Math.max(Math.abs(X(a) - X(b)), Math.abs(Y(a) - Y(b)));
export const near = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b)) === 1;
const take = (st, w, k) => { st.items.forEach(([r, c], i) => { if (w[r] === c && !(k >> i & 1) && !(st.order && st.items.some((q, j) => j < i && q[0] === r && !(k >> j & 1)))) k |= 1 << i; }); return k; };
export const full = st => (1 << st.items.length) - 1;
const base = { fresh: st => ({ w: st.at.slice(), k: 0 }), key: s => s.w.join() + '|' + s.k + (s.e === undefined ? '' : 'e' + s.e) + (s.o === undefined ? '' : 'o' + s.o), won: (st, s) => s.k === full(st) && (!st.goal || s.w[0] === st.goal[0] && s.w[1] === st.goal[1]), acts: () => [[2, 0], [2, 1], [2, 2], [2, 3]] };
const no = why => ({ why }), one = [0, 1].flatMap(r => [0, 1, 2, 3].map(d => [r, d]));
/** هل يصل صوت حامل المصباح إلى الآخر: خط مستقيم بلا جدار. يعيد اتجاه المشي نحوه أو -1 */
export const voice = (st, s) => { const a = s.w[1 - s.l], b = s.w[s.l]; for (let d = 0; d < 4; d++) for (let c = go(a, d); c >= 0 && !st.walls.includes(c); c = go(c, d)) if (c === b) return d; return -1; };
/** ما يضيئه المصباح: خطوتان (أو r) من حامله، والجدار يحجب */
export const lit = (st, s) => { const S = new Set([s.w[s.l]]); let F = [s.w[s.l]]; for (let n = 0; n < (st.r || 2); n++) { const N = []; for (const c of F) for (let d = 0; d < 4; d++) { const t = go(c, d); if (t >= 0 && !S.has(t)) { S.add(t); if (!st.walls.includes(t)) N.push(t); } } F = N; } return S; };
/** الخانات التي يمسحها طرف المائدة وهو يدور حول الآخر من a إلى b */
export const sweep = (p, a, b) => { const o = c => [X(c) - X(p), Y(c) - Y(p)], [ax, ay] = o(a), [bx, by] = o(b), h = v => v / 2; return [[ax, ay], [bx, by], [h(ax), h(ay)], [h(bx), h(by)], [h(ax) + h(bx), h(ay) + h(by)], [ax + h(bx), ay + h(by)], [bx + h(ax), by + h(ay)]].map(([x, y]) => { const u = X(p) + x, v = Y(p) + y; return u < 0 || v < 0 || u >= W || v >= H ? -1 : v * W + u; }); };
export const holes = (st, t) => [...st.hole, ...st.cut.slice(0, t)];
export const K = {
  // المشهد الثالث في كل فصل يزيد قاعدة: wind ريح تدفع من يدخلها، rest وmax قوة تنفد، hum صوت يُتبع، hot قِدر يحرق، once باب يُغلق، turn خطوة لها وخطوة له
  // 1. المظلّة: يمشيان معًا، ولا يتباعدان أكثر من خطوة ولو مائلة. البركة wet لا تدخلها ليان، والسقيفة low لا يمرّ تحتها فادي
  rain: { ...base, step(st, s, [, d]) {
    const w = s.w.map((c, r) => { const t = go(c, d); return t < 0 || st.walls.includes(t) || (r ? st.low : st.wet).includes(t) ? c : t; }); for (let n = 0; n < 2; n++) for (const r of [0, 1]) if (w[r] !== s.w[r] && w[r] === w[1 - r]) w[r] = s.w[r];
    if (w[0] === s.w[0] && w[1] === s.w[1]) return no('wall');
    if (st.wind) { const u = w.map(c => { const e = st.wind.find(q => q[0] === c); return e ? e[1] : -1; }); for (let n = 0; n < 2; n++) for (const r of [0, 1]) if (u[r] >= 0) { const t = go(w[r], u[r]); if (t >= 0 && !st.walls.includes(t) && !(r ? st.low : st.wet).includes(t) && t !== w[1 - r]) { w[r] = t; u[r] = -1; } } }
    if (wide(w[0], w[1]) > 1) return no('far'); return { ...s, w, k: take(st, w, s.k) };
  } },
  // 2. المائدة: كل واحد عند طرف، وبينهما خانة. السحب بعيدًا عنهما ينقلها، وسحب أحدهما عكس طولها يديره حول الآخر
  carry: { ...base, fresh: st => ({ w: st.at.slice(), k: 0, ...(st.max ? { e: st.max } : {}) }), acts: s => { const v = Y(s.w[0]) === Y(s.w[1]); return [...base.acts(), ...[0, 1].flatMap(r => (v ? [0, 2] : [1, 3]).map(d => [r, d]))]; }, step(st, s, [t, d]) {
    if (s.e === 0) return no('tired'); const free = c => c >= 0 && !st.walls.includes(c), mid = (a, b) => (a + b) / 2; let w; if (t < 2 && (Y(s.w[0]) === Y(s.w[1])) === d % 2 > 0) t = 2;
    if (t === 2) { w = s.w.map(c => go(c, d)); if (!w.every(free) || !free(go(mid(...s.w), d))) return no('wall'); }
    else { const p = s.w[1 - t], a = go(p, d), b = a < 0 ? -1 : go(a, d); if (b < 0 || !sweep(p, s.w[t], b).every(free)) return no('swing'); w = s.w.slice(); w[t] = b; }
    return { ...s, w, k: take(st, w, s.k), ...(st.max ? { e: w.some(c => st.rest.includes(c)) ? st.max : s.e - 1 } : {}) };
  } },
  // 3. المصباح: حامله l يمشي حيث شاء إلا فوق الحجر stone، فهو لا يرى ما تحت قدميه. والآخر لا يخطو إلا في الضوء، ويعبر الحجر. يتناولانه متجاورين
  lamp: { ...base, fresh: st => ({ w: st.at.slice(), k: 0, l: st.l }), key: s => s.w.join() + '|' + s.k + s.l, acts: () => [...one, [3, 0]], step(st, s, [t, d]) {
    if (t === 3) return near(...s.w) ? { ...s, l: 1 - s.l } : no('reach'); const c = go(s.w[t], d); if (c < 0 || st.walls.includes(c) || c === s.w[1 - t]) return no('wall'); if (t === s.l ? st.stone.includes(c) : !lit(st, s).has(c) && !(st.hum && voice(st, s) === d)) return no(t === s.l ? 'stone' : 'dark');
    const w = s.w.slice(); w[t] = c; return { ...s, w, k: take(st, w, s.k) };
  } },
  // 4. العشاء: المائدة صف في الوسط، ليان فوقها وفادي تحتها. يتحركان معًا وفادي معكوس فوق وتحت. من يمرّ بشيء ويده فارغة يحمله، ويضعه في مكانه.
  // إذا وقفا متقابلين عند المائدة وسُحبا نحوها تبادلا ما في أيديهما. items: [عند من، الخانة، الاسم، مكانه]. it: 0 في موضعه الأول، 1 مع ليان، 2 مع فادي، 3 وصل
  pass: { ...base, fresh: st => ({ w: st.at.slice(), k: 0, it: st.items.map(() => 0), ...(st.hot ? { h: 0 } : {}) }), key: s => s.w.join() + '|' + s.it.join('') + (s.h ?? ''), step(st, s, [, d]) {
    const e = r => r && !(d % 2) ? 2 - d : d, t = s.w.map((c, r) => { const q = go(c, e(r)); return q < 0 || st.walls.includes(q) || (q / W | 0) === 4 ? c : q; }), it = s.it.slice();
    if (t[0] === s.w[0] && t[1] === s.w[1]) { if (d !== 2 || s.w[1] - s.w[0] !== 14 || !it.some(v => v === 1 || v === 2)) return no('wall'); return { ...s, it: it.map(v => v === 1 ? 2 : v === 2 ? 1 : v), ...(st.hot ? { h: 0 } : {}) }; }
    let h = s.h; const P = st.items.length - 1, own = s.it[P]; if (st.hot && (own === 1 || own === 2) && t[own - 1] !== s.w[own - 1] && ++h > st.hot) return no('hot');
    for (const r of [0, 1]) { if (t[r] === s.w[r]) continue; const h = it.indexOf(1 + r); if (h >= 0 && st.items[h][3] === t[r]) it[h] = 3; else if (h < 0) { const i = st.items.findIndex((q, j) => it[j] === 0 && q[1] === t[r]); if (i >= 0) it[i] = 1 + r; } }
    return { ...s, w: t, it, ...(st.hot ? { h: it[P] === own ? h : 0 } : {}), k: it.reduce((k, v, i) => v === 3 ? k | 1 << i : k, 0) };
  } },
  // 5. البيت: ليان تمشي وفادي يمشي عكسها. room رقم غرفة كل خانة، والباب غرفة وحده. لا يجتمعان في غرفة، ولا يتقابلان عبر باب. الأشياء بترتيبها order
  apart: { ...base, fresh: st => ({ w: st.at.slice(), k: 0, ...(st.once ? { o: 0 } : {}) }), step(st, s, [, d]) {
    const shut = c => st.once && s.o >> st.doors.indexOf(c) & 1 && st.doors.includes(c), w = s.w.map((c, r) => { const t = go(c, r ? (d + 2) % 4 : d); return t < 0 || st.walls.includes(t) || shut(t) ? c : t; }); if (w[0] === s.w[0] && w[1] === s.w[1]) return no('wall'); if (st.room[w[0]] === st.room[w[1]] || w[0] === s.w[1] && w[1] === s.w[0]) return no('meet'); let o = s.o; if (st.once) for (const r of [0, 1]) if (w[r] !== s.w[r] && st.doors.includes(s.w[r])) o |= 1 << st.doors.indexOf(s.w[r]); return { ...s, w, k: take(st, w, s.k), ...(st.once ? { o } : {}) };
  } },
  // 6. الأرض تتشقق: كل خطوة من أي منهما تُسقط الخانة التالية في cut. لا يخطو أحد فوق فراغ، ولا تسقط خانة وتحتها قدم. يفوزان متجاورين
  crack: { ...base, fresh: st => ({ w: st.at.slice(), k: 0, t: 0 }), key: s => s.w.join() + '|' + s.k + '|' + s.t, acts: () => one, unit: true, count: (st, s) => s.t, won: (st, s) => s.k === full(st) && near(...s.w), step(st, s, [t, d]) {
    if (st.turn && (s.t + st.turn - 1) % 2 !== t) return no('turn'); const c = go(s.w[t], d); if (c < 0 || st.walls.includes(c) || c === s.w[1 - t]) return no('wall'); if (holes(st, s.t).includes(c)) return no('hole'); if (s.t >= st.cut.length) return no('end'); const w = s.w.slice(); w[t] = c; if (w.includes(st.cut[s.t])) return no('falls'); return { ...s, w, t: s.t + 1, k: take(st, w, s.k) };
  } }
};
export const step = (st, s, a) => K[st.kind].step(st, s, a), fresh = st => K[st.kind].fresh(st), key = s => (s.it ? K.pass : s.t !== undefined ? K.crack : s.l !== undefined ? K.lamp : base).key(s), won = (st, s) => K[st.kind].won(st, s);
export const moves = (st, s) => K[st.kind].acts(s).flatMap(([t, d]) => { const o = []; let a = s; for (let n = 1; n < (K[st.kind].unit || t === 3 || st.kind === 'carry' && t < 2 ? 2 : 9); n++) { const b = step(st, a, [t, d]); if (b.why) break; const hand = b.it && b.w[0] === a.w[0] && b.w[1] === a.w[1]; if (hand && n > 1) break; o.push({ m: [t, d, n], s: b }); a = b; if (hand) break; } return o; });
export const apply = (st, s, [t, d, n]) => { for (; n--;) { const b = step(st, s, [t, d]); if (b.why) break; s = b; } return s; };
export const count = (st, s) => K[st.kind].count?.(st, s), hint = () => undefined;
