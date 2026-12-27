// Is a board worth playing? node weigh.mjs folder-of-the-kind [file of boards]. Beside the least number of moves it tells:
//   ways: how many shortest answers there are · pick: free moves at each step of the answer, on the average · forced: steps where nothing else can be done but to go back · turn: steps of the answer that undo something already as it must be in the end (the trap)
//   luck: of 400 players who move at random but do not go straight back, how many in a hundred win within four times the least · idle: parts of the board the answer never touches
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { readFileSync } from 'node:fs'; import { dice, solve } from './search.mjs';
export function weigh(R, st) {
  const v = solve(R, st), sol = st.sol, S = [R.fresh(st)]; for (const m of sol) S.push(R.apply(st, S[S.length - 1], m)); const end = S[S.length - 1]; let forced = 0, pick = 0, turn = 0;
  for (let i = 0; i < sol.length; i++) { const M = R.moves(st, S[i]), was = i ? R.key(S[i - 1]) : null, go = M.filter(n => R.key(n.s) !== was); pick += M.length; if (go.length <= 1) forced++; if (S[i].some((x, k) => x === end[k] && S[i + 1][k] !== x)) turn++; }
  const { r, of } = dice(5); let won = 0; for (let n = 0; n < 400; n++) { let s = S[0], was = null; for (let k = 0; k < v.par * 4; k++) { const M = R.moves(st, s), go = M.filter(m => R.key(m.s) !== was), m = of(go.length ? go : M); was = R.key(s); s = m.s; if (R.won(st, s)) { won++; break; } } }
  return { par: v.par, size: v.size, wins: v.wins, ways: v.ways, pick: +(pick / sol.length).toFixed(1), forced, turn, luck: +(won / 4).toFixed(1) };
}
if (process.argv[1].endsWith('weigh.mjs')) { const dir = resolve(process.argv[2]), R = await import(pathToFileURL(dir + '/rules.js')), f = process.argv[3], B = f ? readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l).st) : (await import(pathToFileURL(dir + '/boards.js'))).default; B.forEach((st, i) => console.log(JSON.stringify({ i, ...weigh(R, st) }))); }
