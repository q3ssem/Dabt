// Thirty short stages, five in each place. start: cars that stand in each street at once; flow, gap: a thin steady stream; waves: [second, street, how many, seconds between]; rush: how many do not stop by themselves
// long: every so many-th car is a long bus; gates: [second, 'walk' or 'shut', street, seconds]; amb: [second, street]; bells: when the clock strikes, toll: rounds of cars it brings
// From stage 6 on no light shows whose way is free (GUIDED in game.js), so the hardest were cooled again (t/cool.mjs)
// Streets: 0 up, 1 left, 2 right, 3 down; kinds: red, taxi, small bus, jeep. How full they are was found with simulated players (t/gen.mjs)
export default [
  // the old market
  { seed: 11, start: [4, 2, 3, 3], flow: 8, gap: 2, waves: [[7, 3, 8, .8]], turns: .3, kinds: [1, 1, 0, 0] },
  { seed: 22, start: [5, 3, 3, 4], flow: 14, gap: 1.6, waves: [[7, 0, 6, .7], [17, 2, 5, .8]], turns: .4, kinds: [2, 2, 0, 2] },
  { seed: 33, start: [4, 2, 3, 3], flow: 16, gap: 1.5, waves: [[5, 3, 8, .6], [13, 1, 7, .6], [21, 0, 9, .55]], turns: .45, kinds: [2, 2, 1, 2], rush: 3 },
  { seed: 44, start: [4, 3, 3, 4], flow: 18, gap: 1.6, waves: [[4, 2, 7, .62], [12, 0, 10, .6], [21, 1, 7, .62], [29, 3, 10, .58]], turns: .5, kinds: [2, 2, 2, 2], rush: 4 },
  { seed: 55, start: [5, 3, 4, 4], flow: 20, gap: 1.5, waves: [[4.5,1,7,0.66],[10,3,10,0.57],[18,2,8,0.59],[25,0,11,0.55],[33,1,7,0.59]], turns: .5, kinds: [2, 2, 2, 2], rush: 5 },
  // the port: long buses
  {place: 2, seed: 66, start: [3,2,2,4], flow: 11, gap: 1.88, streets: [1.3,1,1,1.3], waves: [[5.82,2,5,0.75],[15,0,7,0.75]], turns: 0.45, kinds: [2,2,0,2], rush: 1, long: 7},
  {place: 2, seed: 77, start: [4,2,3,4], flow: 13, gap: 1.79, streets: [1.3,1,1,1.3], waves: [[5.55,1,5,0.71],[14.41,2,5,0.71],[23.27,3,8,0.71]], turns: 0.45, kinds: [2,2,0,2], rush: 2, long: 7},
  {place: 2, seed: 88, start: [5,3,3,4], flow: 15, gap: 1.7, streets: [1.3,1,1,1.3], waves: [[5.33,2,6,0.67],[13.92,1,6,0.67],[22.51,0,9,0.67]], turns: 0.45, kinds: [2,2,0,2], rush: 2, long: 5},
  {place: 2, seed: 99, start: [5,3,3,4], flow: 14, gap: 1.66, streets: [1.3,1,1,1.3], waves: [[5.21,1,5,0.75],[13.65,3,8,0.75],[22.1,0,8,0.75],[30.54,2,5,0.75]], turns: 0.45, kinds: [2,2,0,2], rush: 3, long: 5},
  {place: 2, seed: 110, start: [5,3,3,6], flow: 15, gap: 1.59, streets: [1.3,1,1,1.3], waves: [[5.03,3,8,0.73],[13.26,2,6,0.73],[21.49,1,6,0.73],[29.72,0,8,0.73]], turns: 0.45, kinds: [2,2,0,2], rush: 3, long: 5},
  // the oasis: walkers
  {place: 3, seed: 121, start: [4,2,2,3], flow: 12, gap: 1.87, streets: [1.3,1,1,1.3], waves: [[5.78,3,7,0.74],[14.91,0,7,0.74]], turns: 0.45, kinds: [2,2,1,2], rush: 1, gates: [[7,'walk',0,4.4]]},
  {place: 3, seed: 132, start: [5,3,3,4], flow: 13, gap: 1.77, streets: [1.3,1,1,1.3], waves: [[5.51,2,6,0.7],[14.31,1,6,0.7],[23.12,3,8,0.7]], turns: 0.45, kinds: [2,2,1,2], rush: 2, gates: [[7,'walk',3,4.4],[18.96,'walk',0,4.4]]},
  {place: 3, seed: 143, start: [5,3,3,5], flow: 15, gap: 1.69, streets: [1.3,1,1,1.3], waves: [[5.28,3,9,0.66],[13.82,1,6,0.66],[22.35,0,9,0.66]], turns: 0.45, kinds: [2,2,1,2], rush: 2, gates: [[7,'walk',0,4.4],[18.44,'walk',3,4.4]]},
  {place: 3, seed: 154, start: [4,3,3,5], flow: 15, gap: 1.7, streets: [1.3,1,1,1.3], waves: [[5.31,2,6,0.67],[13.88,0,9,0.67],[22.45,3,9,0.67]], turns: 0.45, kinds: [2,2,1,2], rush: 2, gates: [[7,'walk',3,4.4],[14.68,'walk',0,4.4],[22.35,'walk',3,4.4]], long: 9},
  {place: 3, seed: 165, start: [6,3,3,6], flow: 15, gap: 1.6, streets: [1.3,1,1,1.3], waves: [[5.06,0,9,0.72],[13.32,1,6,0.72],[21.59,3,9,0.72],[29.85,2,6,0.72]], turns: 0.45, kinds: [2,2,1,2], rush: 3, gates: [[7,'walk',0,4.4],[17.04,'walk',3,4.4],[27.08,'walk',0,4.4]], long: 9},
  // the mountain: streets that close
  {place: 4, seed: 176, start: [4,2,2,3], flow: 12, gap: 1.85, streets: [1.3,1,1,1.3], waves: [[5.73,2,5,0.74],[14.81,1,5,0.74],[23.88,0,7,0.74]], turns: 0.45, kinds: [2,2,1,2], rush: 2, gates: [[9,'shut',1,6.5]]},
  {place: 4, seed: 187, start: [4,2,3,4], flow: 13, gap: 1.75, streets: [1.3,1,1,1.3], waves: [[5.46,2,5,0.81],[14.21,3,7,0.81],[22.96,1,5,0.81]], turns: 0.45, kinds: [2,2,1,2], rush: 2, gates: [[9,'shut',2,6.5],[19.86,'shut',0,6.5]]},
  {place: 4, seed: 198, start: [4,3,3,5], flow: 15, gap: 1.67, streets: [1.3,1,1,1.3], waves: [[5.24,1,6,0.66],[13.72,0,9,0.66],[22.2,3,9,0.66],[30.68,2,6,0.66]], turns: 0.45, kinds: [2,2,1,2], rush: 3, gates: [[9,'shut',3,6.5],[23.58,'shut',1,6.5]]},
  {place: 4, seed: 209, start: [5,3,3,4], flow: 15, gap: 1.63, streets: [1.3,1,1,1.3], waves: [[5.12,1,6,0.73],[13.45,3,9,0.73],[21.79,2,6,0.73],[30.13,0,9,0.73]], turns: 0.45, kinds: [2,2,1,2], rush: 3, gates: [[7,'walk',3,4.4],[9,'shut',0,8],[18.49,'shut',2,8],[27.98,'shut',0,8]]},
  {place: 4, seed: 220, start: [6,3,3,5], flow: 15, gap: 1.64, streets: [1.3,1,1,1.3], waves: [[5.16,0,9,0.7],[13.55,3,9,0.7],[21.94,1,6,0.7],[30.34,2,6,0.7]], turns: 0.45, kinds: [2,2,1,2], rush: 3, gates: [[7,'walk',0,4.4],[9,'shut',1,8],[18.58,'shut',3,8],[28.15,'shut',1,8]]},
  // the craftsmen: ambulances
  {place: 5, seed: 231, start: [4,2,2,3], flow: 12, gap: 1.83, streets: [1.3,1,1,1.3], waves: [[5.69,2,5,0.73],[14.71,0,8,0.73],[23.73,3,8,0.73]], turns: 0.45, kinds: [2,2,1,2], rush: 2, amb: [[6,1]]},
  {place: 5, seed: 242, start: [5,2,3,4], flow: 14, gap: 1.74, streets: [1.3,1,1,1.3], waves: [[5.42,0,9,0.69],[14.11,1,6,0.69],[22.81,2,6,0.69]], turns: 0.45, kinds: [2,2,1,2], rush: 2, amb: [[6,2],[17.75,1]]},
  {place: 5, seed: 253, start: [5,3,3,4], flow: 14, gap: 1.65, streets: [1.3,1,1,1.3], waves: [[5.19,0,8,0.75],[13.62,2,5,0.75],[22.05,1,5,0.75],[30.47,3,8,0.75]], turns: 0.45, kinds: [2,2,1,2], rush: 3, amb: [[6,3],[21.45,2]]},
  {place: 5, seed: 264, start: [5,3,3,5], flow: 15, gap: 1.66, streets: [1.3,1,1,1.3], waves: [[5.22,2,6,0.66],[13.68,0,9,0.66],[22.15,1,6,0.66],[30.61,3,9,0.66]], turns: 0.45, kinds: [2,2,1,2], rush: 3, amb: [[6,0],[16.36,3],[26.72,2]], gates: [[9,'shut',0,6.5]]},
  {place: 5, seed: 275, start: [5,3,3,6], flow: 14, gap: 1.65, streets: [1.3,1,1,1.3], waves: [[5.19,0,9,0.72],[13.62,2,5,0.72],[22.05,1,5,0.72],[30.47,3,9,0.72]], turns: 0.45, kinds: [2,2,1,2], rush: 3, amb: [[6,1],[16.3,0],[26.6,3]], gates: [[9,'shut',1,6.5]]},
  // the clock tower: the bell, and all the others
  {place: 6, seed: 286, start: [4,3,3,4], flow: 12, gap: 1.82, streets: [1.3,1,1,1.3], waves: [[5.64,0,8,0.72],[14.61,2,5,0.72],[23.58,3,8,0.72]], turns: 0.45, kinds: [2,2,1,2], rush: 2, bells: [14], toll: 2, long: 9},
  {place: 6, seed: 297, start: [5,2,2,4], flow: 13, gap: 1.77, streets: [1.3,1,1,1.3], waves: [[5.52,0,8,0.7],[14.34,3,8,0.7],[23.17,1,5,0.7]], turns: 0.45, kinds: [2,2,1,2], rush: 2, bells: [14], toll: 2, gates: [[7,'walk',3,4.4]]},
  {place: 6, seed: 308, start: [4,3,3,5], flow: 13, gap: 1.77, streets: [1.3,1,1,1.3], waves: [[5.52,2,5,0.7],[14.34,1,5,0.7],[23.17,3,8,0.7]], turns: 0.45, kinds: [2,2,1,2], rush: 2, bells: [13,30], toll: 2, gates: [[9,'shut',3,6.5]], long: 9},
  {place: 6, seed: 319, start: [5,2,3,4], flow: 14, gap: 1.73, streets: [1.3,1,1,1.3], waves: [[5.4,0,9,0.68],[14.08,3,9,0.68],[22.76,2,6,0.68]], turns: 0.45, kinds: [2,2,1,2], rush: 2, bells: [13,30], toll: 2, amb: [[6,0]], gates: [[7,'walk',3,4.4]]},
  {place: 6, seed: 330, start: [5,3,3,5], flow: 14, gap: 1.66, streets: [1.3,1,1,1.3], waves: [[5.22,1,5,0.79],[13.68,0,7,0.79],[22.15,2,5,0.79],[30.61,3,7,0.79]], turns: 0.45, kinds: [2,2,1,2], rush: 3, bells: [13,30], toll: 3, amb: [[6,1]], gates: [[9,'shut',1,6.5]], long: 9}
];
