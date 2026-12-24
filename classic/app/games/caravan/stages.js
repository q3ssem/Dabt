// Two stops of eight so far, three puzzles in each. The order is tied to the players' progress: only add at the end.
// stop: the place on the map. par: the fewest moves, proved by check.js. A road of stars has one answer only.
export default [
  { "stop": 0, "kind": "well", "jars": [3, 5], "full": [0, 0], "want": 4, "par": 6 },
  { "stop": 0, "kind": "well", "jars": [4, 9], "full": [0, 0], "want": 6, "par": 8 },
  { "stop": 0, "kind": "well", "jars": [12, 7, 5], "full": [12, 0, 0], "want": 6, "dry": 1, "twice": 1, "par": 11 },
  { "stop": 1, "kind": "stars", "stars": [2, 5, 8, 11, 14, 17, 24, 26, 29], "start": 17, "end": 24, "par": 8 },
  { "stop": 1, "kind": "stars", "stars": [0, 1, 18, 19, 20, 25, 26, 29, 31, 32, 36, 37, 42, 44], "start": 25, "end": 29, "par": 13 },
  { "stop": 1, "kind": "stars", "stars": [7, 8, 9, 12, 18, 20, 21, 22, 27, 29, 30, 31, 33, 34, 35, 36, 39, 41, 44, 46], "start": 18, "end": 12, "par": 19 }
];
