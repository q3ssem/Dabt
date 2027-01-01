// Who is where: people at their work, who stay where they are and do not move (Qasim, Jan 1). Seen from above; turned 0 they look up the picture. Units of the picture, 430 wide.
// name to its row in folk.webp
export const WHO = { baker: 0, nets: 1, greens: 2, smith: 3, joiner: 4, angler: 5, farmer: 6, weaver: 7, waters: 8, elder: 9, mends: 10, porter: 11, man: 12, woman: 13, kids: 14, sweeps: 15 };
// [who, x, y, turned]
const Q = Math.PI / 2;
export const FOLK = {
  1: [['smith', 382, 508, 0]],
  2: [['angler', 385, 369, Math.PI], ['nets', 116, 370, 0]],
  3: [['sweeps', 60, 260, 0]],
  4: [['kids', 56, 590, 0]],
  5: [['smith', 106, 371, 0], ['weaver', 404, 257, 0], ['joiner', 60, 259, 0]],
  6: [['waters', 82, 260, Math.PI]],
  r1: [['kids', 122, 92, 0], ['elder', 46, 150, 0], ['sweeps', 118, 452, 0]],
  r2: [['elder', 21, 172, Q], ['kids', 322, 98, 0], ['greens', 118, 462, 0]],
  r3: [['sweeps', 305, 455, 0]],
  r4: [['kids', 106, 162, 0], ['elder', 337, 211, 0], ['sweeps', 84, 438, 0]],
  t1: [['elder', 126, 337, 0], ['angler', 384, 604, Q]],
  t2: [['elder', 340, 290, 0], ['sweeps', 70, 556, 0]],
  r5: [['kids', 122, 452, 0], ['elder', 330, 590, 0]]
};
export const TOWNS = {
  port: [['angler', 62, 560, -Q], ['kids', 268, 606, 0], ['joiner', 300, 1512, 0], ['greens', 250, 1206, 0]],
  works: [['mends', 322, 812, 0], ['kids', 306, 1836, 0], ['mends', 128, 1606, 0], ['sweeps', 212, 2058, 0]],
  farms: [['farmer', 216, 384, 0], ['farmer', 206, 1676, 0], ['waters', 206, 1590, 0], ['kids', 190, 690, 0], ['greens', 222, 1000, 0]],
  woods: [['elder', 246, 1446, -Q], ['angler', 306, 536, Math.PI], ['joiner', 236, 1246, 0], ['waters', 284, 1858, 0]],
  towers: [['kids', 212, 300, 0], ['sweeps', 244, 842, 0], ['waters', 130, 820, 0]],
  coast: [['elder', 352, 640, Q], ['kids', 352, 820, 0], ['nets', 186, 1790, 0], ['greens', 182, 850, 0], ['angler', 352, 1340, Q]]
};
