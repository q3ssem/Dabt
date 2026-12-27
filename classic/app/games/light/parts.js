// The painted pieces of this puzzle (R31), laid once into one sheet; under each mirror a shallow dent in the stone.
export const HUE = [{ 1: '#e5382c', 2: '#f4ad00', 4: '#1c72e8', 3: '#f36c10', 5: '#9a3dd8', 6: '#1ba24c', 7: '#ffffff' }, { 1: '#ff5444', 2: '#ffc63a', 4: '#3f93ff', 3: '#ff9238', 5: '#c97bfa', 6: '#55d873', 7: '#fff8e2' }];
/** the edge that keeps a beam readable on the pale board */
export const DEEP = { 1: '#9c1a14', 2: '#a96900', 4: '#0c469c', 3: '#a63d00', 5: '#5f1f93', 6: '#0a662c', 7: '#5a6873' };
const S = 58, COLS = 8, NAMES = ['s1', 's2', 's4', 'seat', 'half', 'mir', 'cut', 'w', ...[1, 2, 4, 3, 5, 6, 7].flatMap(c => [`l${c}0`, `l${c}1`])];
export const MAP = Object.fromEntries(NAMES.map((n, i) => [n, [i % COLS * S * 3, (i / COLS | 0) * S * 3, S * 3, S * 3]]));
/* where each stands in art/pieces.webp */
const PAINTED = ['s1', 's2', 's4', 'mir', 'cut', 'w', 'l10', 'l11', 'l20', 'l21', 'l40', 'l41', 'l30', 'l31', 'l50', 'l51', 'l60', 'l61', 'l70', 'l71'];
function dent(g, n) { const v = g.createRadialGradient(0, -3, 6, 0, 0, 21); v.addColorStop(0, n ? 'rgba(2,8,22,.4)' : 'rgba(104,66,26,.2)'); v.addColorStop(.86, n ? 'rgba(2,8,22,.26)' : 'rgba(104,66,26,.1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.beginPath(); g.arc(0, 0, 21, 0, 7); g.fill(); }
/** all of them on one sheet, at three times their size */
export function sheet(c, n, pieces) { c.width = COLS * S * 3; c.height = Math.ceil(NAMES.length / COLS) * S * 3; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; for (const k of NAMES) { const m = MAP[k], at = PAINTED.indexOf(k); g.save(); g.translate(m[0] + S * 1.5, m[1] + S * 1.5); g.scale(3, 3); if (at < 0) dent(g, n); else { g.shadowColor = n ? 'rgba(0,4,16,.55)' : 'rgba(60,32,8,.42)'; g.shadowBlur = 8; g.shadowOffsetY = 5; if (k === 'mir' || k === 'cut') g.rotate(-Math.PI / 4); g.drawImage(pieces, at * 174, 0, 174, 174, -29, -29, 58, 58); } g.restore(); } return c; }
