// The mouth of the hollow. Rules alone. Two hollows hold tools one on another; only the tool at an open mouth can be taken. Pegs hold one tool each, of the signs they accept.
// The board: room: how many each hollow holds; tools: [[sign, home], …] tool 0 is the wanted one, home is the hollow of the others; in: what lies in each hollow, from the foot up; pegs: the signs each peg accepts.
// Second showing, lid: 1 when hollow 0 is open at both ends and its lid shuts one of them. Third, tray: 1 when a mate stands by a hollow and holds one tool, of any sign, that came out of it or goes into it; the mate walks when told.
// s = { in, peg, lid, by, tray }. m = [tool, 'h0' | 'h1' | 'p0' … | 't'], ['lid'] or ['by'].
// Won when tool 0 is out on a peg and every other tool is in its own hollow.
export const fresh = st => ({ in: st.in.map(l => l.slice()), peg: st.pegs.map(() => -1), lid: 0, by: 0, tray: -1 });
export const where = (s, t) => { for (const h of [0, 1]) if (s.in[h].includes(t)) return 'h' + h; const p = s.peg.indexOf(t); return p >= 0 ? 'p' + p : 't'; };
/** the tool at the open mouth of a hollow */
export const first = (s, h) => h === 0 && s.lid ? s.in[0][0] : s.in[h][s.in[h].length - 1];
export const why = (st, s, [t, to]) => {
  if (t === 'lid') return st.lid ? null : 'same'; if (t === 'by') return st.tray ? null : 'same';
  const a = where(s, t); if (a === to) return 'same'; if (a[0] === 'h' && first(s, +a[1]) !== t) return 'deep'; if ((a[0] === 'h') === (to[0] === 'h')) return 'hand';
  if (to[0] === 'h') { if (s.in[+to[1]].length >= st.room[+to[1]]) return 'full'; return a === 't' && s.by !== +to[1] ? 'reach' : null; }
  if (to === 't') return !st.tray ? 'same' : s.tray >= 0 ? 'busy' : s.by !== +a[1] ? 'reach' : null;
  const p = +to.slice(1); return s.peg[p] >= 0 ? 'busy' : st.pegs[p].includes(st.tools[t][0]) ? null : 'sign';
};
export const apply = (st, s, [t, to]) => {
  const n = { in: s.in.map(l => l.slice()), peg: s.peg.slice(), lid: s.lid, by: s.by, tray: s.tray }; if (t === 'lid') { n.lid = 1 - s.lid; return n; } if (t === 'by') { n.by = 1 - s.by; return n; }
  const a = where(s, t); if (a[0] === 'h') n.in[+a[1]].splice(n.in[+a[1]].indexOf(t), 1); else if (a === 't') n.tray = -1; else n.peg[+a.slice(1)] = -1;
  if (to[0] === 'h') { const h = +to[1]; h === 0 && s.lid ? n.in[0].unshift(t) : n.in[h].push(t); } else if (to === 't') n.tray = t; else n.peg[+to.slice(1)] = t; return n;
};
export const all = st => [...st.tools.flatMap((_, t) => ['h0', 'h1', ...st.pegs.map((_, p) => 'p' + p), ...(st.tray ? ['t'] : [])].map(to => [t, to])), ...(st.lid ? [['lid']] : []), ...(st.tray ? [['by']] : [])];
export const moves = (st, s) => all(st).filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) }));
export const near = (st, s) => st.tools.filter(([, home], t) => { const a = where(s, t); return t ? a !== 'h' + home : a[0] !== 'p'; }).length;
export const won = (st, s) => near(st, s) === 0;
export const key = s => JSON.stringify([s.in, s.peg, s.lid, s.by, s.tray]);
export const plain = st => { const { lid, tray, ...o } = st; return st.show > 2 ? { ...o, ...(lid ? { lid } : {}) } : o; };
