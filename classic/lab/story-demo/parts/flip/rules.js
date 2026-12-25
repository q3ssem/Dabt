// The lights. s = nine cells of 0 and 1; a move is the cell touched: it turns with its neighbours. Won when all are 1.
export const near = c => [c, ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => [c % 3 + x, (c / 3 | 0) + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < 3 && y < 3).map(([x, y]) => y * 3 + x)];
export const fresh = st => st.at.slice();
export const apply = (st, s, c) => { const t = s.slice(); for (const n of near(c)) t[n] ^= 1; return t; };
export const moves = (st, s) => s.map((v, m) => ({ m, s: apply(st, s, m) }));
export const won = (st, s) => s.every(v => v);
export const key = s => s.join('');
