// الفصل 11، الطقّة: تسع قطع. القطعة تلتصق في مكانها إن كانت مستقيمة وبجانب قطعة ملتصقة. قطعتان خبّأهما كل واحد، واليدان آخر شيء.
export const ROW = [0, 292, 474, 720], COL = [0, 302, 660, 960], HANDS = 7, WOOD = 1, HID = { L: { id: 8, r: 'w', at: 'desk' }, F: { id: 6, r: 'k', at: 'drawers' } };
export const fresh = () => ({ room: { L: 'h', F: 'h' }, hand: { L: null, F: null }, on: [WOOD], tray: [{ i: 5, r: 1 }, { i: 0, r: 3 }, { i: 4, r: 2 }, { i: 3, r: 1 }, { i: 2, r: 2 }], got: {}, done: 0 });
const NEAR = i => [i % 3 && i - 1, i % 3 < 2 && i + 1, i > 2 && i - 3, i < 6 && i + 3].filter((v, k) => v !== false && !(k === 0 && i % 3 === 0));
export function spin(s0, i) { const s = structuredClone(s0), t = s.tray.find(q => q.i === i); if (!t) return null; t.r = (t.r + 1) % 4; return s; }
export function put(s0, i, cell) { const s = structuredClone(s0), t = s.tray.find(q => q.i === i); if (!t || s.on.includes(cell)) return null; if (cell !== i) return { why: 'place' }; if (t.r) return { why: 'turn' }; if (!NEAR(i).some(n => s.on.includes(n))) return { why: 'alone' }; s.tray = s.tray.filter(q => q.i !== i); s.on.push(i); return { s, ev: s.tray.length ? 'on' : s.on.length === 6 ? 'six' : s.on.length === 8 ? 'eight' : 'on' }; }
export function find(s0, w, id) { const h = HID[w]; if (s0.on.length < 6 || s0.got[w] || s0.room[w] !== h.r || h.at !== id) return null; const s = structuredClone(s0); s.got[w] = 1; s.tray.push({ i: h.id, r: w === 'L' ? 1 : 3 }); return { s, i: h.id }; }
export const next = s => s.tray.find(t => NEAR(t.i).some(n => s.on.includes(n)));
