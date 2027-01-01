// Who is where: people at their work, each in four pictures, and some who walk. Seen from above; turned 0 they look up the picture. Units of the picture, 430 wide.
// name to its row in folk.webp
export const WHO = { baker: 0, nets: 1, greens: 2, smith: 3, joiner: 4, angler: 5, farmer: 6, weaver: 7, waters: 8, elder: 9, mends: 10, porter: 11, man: 12, woman: 13, kids: 14, sweeps: 15 };
// [who, x, y, turned] works there; [who, x, y, x, y] with five or more walks to and fro
const Q = Math.PI / 2;
export const FOLK = {
  1: [['smith', 382, 508, 0], ['man', 267, 40, 267, 205], ['woman', 163, 590, 163, 430]],
  2: [['angler', 385, 369, Math.PI], ['nets', 116, 370, 0], ['porter', 163, 420, 163, 610], ['man', 30, 262, 104, 262]],
  3: [['sweeps', 60, 260, 0], ['woman', 267, 200, 267, 60], ['man', 163, 430, 163, 600]],
  4: [['kids', 56, 590, 0], ['man', 267, 60, 267, 200], ['woman', 163, 600, 163, 430]],
  5: [['smith', 106, 371, 0], ['weaver', 404, 257, 0], ['joiner', 60, 259, 0], ['porter', 163, 610, 163, 430]],
  6: [['waters', 82, 260, Math.PI], ['man', 163, 430, 163, 610], ['woman', 267, 205, 267, 50]],
  r1: [['kids', 122, 92, 0], ['elder', 46, 150, 0], ['man', 300, 128, 300, 92], ['sweeps', 118, 452, 0], ['woman', 330, 436, 392, 436]],
  r2: [['woman', 114, 72, 114, 172], ['elder', 21, 172, Q], ['kids', 322, 98, 0], ['greens', 118, 462, 0], ['man', 312, 408, 312, 470]],
  r3: [['man', 300, 112, 392, 112], ['man', 78, 438, 138, 438], ['woman', 300, 538, 372, 538], ['sweeps', 305, 455, 0]],
  r4: [['kids', 106, 162, 0], ['woman', 300, 132, 300, 74], ['elder', 337, 211, 0], ['man', 312, 468, 356, 468], ['sweeps', 84, 438, 0]],
  t1: [['elder', 126, 337, 0], ['angler', 384, 604, Q], ['woman', 300, 566, 300, 592]],
  t2: [['man', 62, 104, 108, 104], ['woman', 66, 304, 66, 330], ['elder', 340, 290, 0], ['sweeps', 70, 556, 0], ['man', 320, 566, 372, 566]],
  r5: [['man', 126, 66, 126, 138], ['woman', 300, 106, 358, 106], ['kids', 122, 452, 0], ['man', 350, 424, 350, 500], ['elder', 330, 590, 0]]
};
export const TOWNS = {
  port: [['porter', 192, 356, 330, 356], ['angler', 62, 560, -Q], ['kids', 268, 606, 0], ['joiner', 300, 1512, 0], ['greens', 250, 1206, 0], ['man', 205, 1226, 320, 1226]],
  works: [['mends', 322, 812, 0], ['kids', 306, 1836, 0], ['mends', 128, 1606, 0], ['sweeps', 212, 2058, 0]],
  farms: [['farmer', 216, 384, 0], ['farmer', 206, 1676, 0], ['waters', 206, 1590, 0], ['kids', 190, 690, 0], ['woman', 300, 560, 300, 650], ['greens', 222, 1000, 0]],
  woods: [['elder', 246, 1446, -Q], ['angler', 306, 536, Math.PI], ['joiner', 236, 1246, 0], ['waters', 284, 1858, 0], ['man', 150, 330, 280, 330]],
  towers: [['kids', 212, 300, 0], ['sweeps', 244, 842, 0], ['man', 172, 795, 250, 795], ['woman', 212, 1500, 212, 1570], ['waters', 130, 820, 0]],
  coast: [['elder', 352, 640, Q], ['kids', 352, 820, 0], ['nets', 186, 1790, 0], ['woman', 196, 600, 196, 540], ['greens', 182, 850, 0], ['angler', 352, 1340, Q]]
};
