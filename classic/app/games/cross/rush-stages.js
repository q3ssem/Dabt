// Thirty short stages, five in each place. start: cars that stand in each street at once; flow, gap: a thin steady stream; waves: [second, street, how many, seconds between]; rush: how many do not stop by themselves
// long: every so many-th car is a long bus; gates: [second, 'walk' or 'shut', street, seconds]; amb: [second, street]; bells: when the clock strikes, toll: rounds of cars it brings
// From stage 6 on no light shows whose way is free (GUIDED in game.js), so the hardest were cooled again (t/cool.mjs)
// On Jan 1 2027 the owner asked for hard: from stage 6 on they were heated until an ordinary simulated player wins from nine in ten down to six in ten
// Streets: 0 up, 1 left, 2 right, 3 down; kinds: red, taxi, small bus, jeep. How full they are was found with simulated players (t/gen.mjs)
export default [
  // the old market
  { seed: 11, start: [4, 2, 3, 3], flow: 8, gap: 2, waves: [[7, 3, 8, .8]], turns: .3, kinds: [1, 1, 0, 0] },
  { seed: 22, start: [5, 3, 3, 4], flow: 14, gap: 1.6, waves: [[7, 0, 6, .7], [17, 2, 5, .8]], turns: .4, kinds: [2, 2, 0, 2] },
  { seed: 33, start: [4, 2, 3, 3], flow: 16, gap: 1.5, waves: [[5, 3, 8, .6], [13, 1, 7, .6], [21, 0, 9, .55]], turns: .45, kinds: [2, 2, 1, 2], rush: 3 },
  { seed: 44, start: [4, 3, 3, 4], flow: 18, gap: 1.6, waves: [[4, 2, 7, .62], [12, 0, 10, .6], [21, 1, 7, .62], [29, 3, 10, .58]], turns: .5, kinds: [2, 2, 2, 2], rush: 4 },
  { seed: 55, start: [5, 3, 4, 4], flow: 20, gap: 1.5, waves: [[4.5,1,7,0.66],[10,3,10,0.57],[18,2,8,0.59],[25,0,11,0.55],[33,1,7,0.59]], turns: .5, kinds: [2, 2, 2, 2], rush: 5 },
  // the port: long buses
  {place: 2, seed: 66, start: [3,2,2,4], flow: 13, gap: 1.62, streets: [1.3,1,1,1.3], waves: [[5.82,2,7,0.65],[15,0,9,0.65]], turns: 0.45, kinds: [2,2,0,2], rush: 1, long: 7},
  {place: 2, seed: 77, start: [4,2,3,4], flow: 15, gap: 1.57, streets: [1.3,1,1,1.3], waves: [[5.55,1,7,0.62],[14.41,2,7,0.62],[23.27,3,10,0.62]], turns: 0.45, kinds: [2,2,0,2], rush: 3, long: 7},
  {place: 2, seed: 88, start: [5,3,3,4], flow: 17, gap: 1.49, streets: [1.3,1,1,1.3], waves: [[5.33,2,8,0.59],[13.92,1,8,0.59],[22.51,0,12,0.59]], turns: 0.45, kinds: [2,2,0,2], rush: 3, long: 5},
  {place: 2, seed: 99, start: [5,3,3,4], flow: 17, gap: 1.38, streets: [1.3,1,1,1.3], waves: [[5.21,1,7,0.62],[13.65,3,12,0.62],[22.1,0,12,0.62],[30.54,2,7,0.62]], turns: 0.45, kinds: [2,2,0,2], rush: 5, long: 5},
  {place: 2, seed: 110, start: [5,3,3,6], flow: 17, gap: 1.39, streets: [1.3,1,1,1.3], waves: [[5.03,3,10,0.64],[13.26,2,8,0.64],[21.49,1,8,0.64],[29.72,0,10,0.64]], turns: 0.45, kinds: [2,2,0,2], rush: 4, long: 5},
  // the oasis: walkers
  {place: 3, seed: 121, start: [4,2,2,3], flow: 17, gap: 1.39, streets: [1.3,1,1,1.3], waves: [[5.78,3,13,0.55],[14.91,0,13,0.55]], turns: 0.45, kinds: [2,2,1,2], rush: 2, gates: [[7,'walk',0,4.4]]},
  {place: 3, seed: 132, start: [5,3,3,4], flow: 18, gap: 1.32, streets: [1.3,1,1,1.3], waves: [[5.51,2,11,0.52],[14.31,1,11,0.52],[23.12,3,14,0.52]], turns: 0.45, kinds: [2,2,1,2], rush: 4, gates: [[7,'walk',3,4.4],[18.96,'walk',0,4.4]]},
  {place: 3, seed: 143, start: [5,3,3,5], flow: 16, gap: 1.58, streets: [1.3,1,1,1.3], waves: [[5.28,3,10,0.62],[13.82,1,7,0.62],[22.35,0,10,0.62]], turns: 0.45, kinds: [2,2,1,2], rush: 2, gates: [[7,'walk',0,4.4],[18.44,'walk',3,4.4]]},
  {place: 3, seed: 154, start: [4,3,3,5], flow: 17, gap: 1.49, streets: [1.3,1,1,1.3], waves: [[5.31,2,8,0.59],[13.88,0,12,0.59],[22.45,3,12,0.59]], turns: 0.45, kinds: [2,2,1,2], rush: 3, gates: [[7,'walk',3,4.4],[14.68,'walk',0,4.4],[22.35,'walk',3,4.4]], long: 9},
  {place: 3, seed: 165, start: [6,3,3,6], flow: 17, gap: 1.4, streets: [1.3,1,1,1.3], waves: [[5.06,0,12,0.63],[13.32,1,8,0.63],[21.59,3,12,0.63],[29.85,2,8,0.63]], turns: 0.45, kinds: [2,2,1,2], rush: 4, gates: [[7,'walk',0,4.4],[17.04,'walk',3,4.4],[27.08,'walk',0,4.4]], long: 9},
  // the mountain: streets that close
  {place: 4, seed: 176, start: [4,2,2,3], flow: 14, gap: 1.62, streets: [1.3,1,1,1.3], waves: [[5.73,2,7,0.65],[14.81,1,7,0.65],[23.88,0,9,0.65]], turns: 0.45, kinds: [2,2,1,2], rush: 3, gates: [[9,'shut',1,6.5]]},
  {place: 4, seed: 187, start: [4,2,3,4], flow: 20, gap: 1.24, streets: [1.3,1,1,1.3], waves: [[5.46,2,10,0.57],[14.21,3,14,0.57],[22.96,1,10,0.57]], turns: 0.45, kinds: [2,2,1,2], rush: 4, gates: [[9,'shut',2,6.5],[19.86,'shut',0,6.5]]},
  {place: 4, seed: 198, start: [4,3,3,5], flow: 20, gap: 1.32, streets: [1.3,1,1,1.3], waves: [[5.24,1,10,0.52],[13.72,0,14,0.52],[22.2,3,14,0.52],[30.68,2,10,0.52]], turns: 0.45, kinds: [2,2,1,2], rush: 5, gates: [[9,'shut',3,6.5],[23.58,'shut',1,6.5]]},
  {place: 4, seed: 209, start: [5,3,3,4], flow: 20, gap: 1.29, streets: [1.3,1,1,1.3], waves: [[5.12,1,10,0.58],[13.45,3,14,0.58],[21.79,2,10,0.58],[30.13,0,14,0.58]], turns: 0.45, kinds: [2,2,1,2], rush: 5, gates: [[7,'walk',3,4.4],[9,'shut',0,8],[18.49,'shut',2,8],[27.98,'shut',0,8]]},
  {place: 4, seed: 220, start: [6,3,3,5], flow: 17, gap: 1.44, streets: [1.3,1,1,1.3], waves: [[5.16,0,12,0.61],[13.55,3,12,0.61],[21.94,1,8,0.61],[30.34,2,8,0.61]], turns: 0.45, kinds: [2,2,1,2], rush: 4, gates: [[7,'walk',0,4.4],[9,'shut',1,8],[18.58,'shut',3,8],[28.15,'shut',1,8]]},
  // the craftsmen: ambulances
  {place: 5, seed: 231, start: [4,2,2,3], flow: 13, gap: 1.71, streets: [1.3,1,1,1.3], waves: [[5.69,2,6,0.68],[14.71,0,9,0.68],[23.73,3,9,0.68]], turns: 0.45, kinds: [2,2,1,2], rush: 2, amb: [[6,1]]},
  {place: 5, seed: 242, start: [5,2,3,4], flow: 17, gap: 1.44, streets: [1.3,1,1,1.3], waves: [[5.42,0,13,0.57],[14.11,1,9,0.57],[22.81,2,9,0.57]], turns: 0.45, kinds: [2,2,1,2], rush: 3, amb: [[6,2],[17.75,1]]},
  {place: 5, seed: 253, start: [5,3,3,4], flow: 17, gap: 1.37, streets: [1.3,1,1,1.3], waves: [[5.19,0,12,0.62],[13.62,2,7,0.62],[22.05,1,7,0.62],[30.47,3,12,0.62]], turns: 0.45, kinds: [2,2,1,2], rush: 5, amb: [[6,3],[21.45,2]]},
  {place: 5, seed: 264, start: [5,3,3,5], flow: 20, gap: 1.31, streets: [1.3,1,1,1.3], waves: [[5.22,2,10,0.52],[13.68,0,14,0.52],[22.15,1,10,0.52],[30.61,3,14,0.52]], turns: 0.45, kinds: [2,2,1,2], rush: 5, amb: [[6,0],[16.36,3],[26.72,2]], gates: [[9,'shut',0,6.5]]},
  {place: 5, seed: 275, start: [5,3,3,6], flow: 16, gap: 1.45, streets: [1.3,1,1,1.3], waves: [[5.19,0,12,0.63],[13.62,2,7,0.63],[22.05,1,7,0.63],[30.47,3,12,0.63]], turns: 0.45, kinds: [2,2,1,2], rush: 4, amb: [[6,1],[16.3,0],[26.6,3]], gates: [[9,'shut',1,6.5]]},
  // the clock tower: the bell, and all the others
  {place: 6, seed: 286, start: [4,3,3,4], flow: 17, gap: 1.36, streets: [1.3,1,1,1.3], waves: [[5.64,0,14,0.54],[14.61,2,9,0.54],[23.58,3,14,0.54]], turns: 0.45, kinds: [2,2,1,2], rush: 4, bells: [14], toll: 2, long: 9},
  {place: 6, wet: 1, seed: 297, start: [5,2,2,4], flow: 17, gap: 1.4, streets: [1.3,1,1,1.3], waves: [[5.52,0,13,0.55],[14.34,3,13,0.55],[23.17,1,8,0.55]], turns: 0.45, kinds: [2,2,1,2], rush: 3, bells: [14], toll: 2, gates: [[7,'walk',3,4.4]]},
  {place: 6, seed: 308, start: [4,3,3,5], flow: 16, gap: 1.47, streets: [1.3,1,1,1.3], waves: [[5.52,2,7,0.58],[14.34,1,7,0.58],[23.17,3,12,0.58]], turns: 0.45, kinds: [2,2,1,2], rush: 3, bells: [13,30], toll: 2, gates: [[9,'shut',3,6.5]], long: 9},
  {place: 6, wet: 1, seed: 319, start: [5,2,3,4], flow: 16, gap: 1.52, streets: [1.3,1,1,1.3], waves: [[5.4,0,12,0.6],[14.08,3,12,0.6],[22.76,2,8,0.6]], turns: 0.45, kinds: [2,2,1,2], rush: 3, bells: [13,30], toll: 2, amb: [[6,0]], gates: [[7,'walk',3,4.4]]},
  {place: 6, seed: 330, start: [5,3,3,5], flow: 15, gap: 1.55, streets: [1.3,1,1,1.3], waves: [[5.22,1,6,0.74],[13.68,0,8,0.74],[22.15,2,6,0.74],[30.61,3,8,0.74]], turns: 0.45, kinds: [2,2,1,2], rush: 4, bells: [13,30], toll: 3, amb: [[6,1]], gates: [[9,'shut',1,6.5]], long: 9}
];
