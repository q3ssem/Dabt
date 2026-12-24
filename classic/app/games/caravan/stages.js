// Four stops of eight so far, three puzzles in each. The order is tied to the players' progress: only add at the end.
// stop: the place on the map. par: the fewest moves, proved by check.js. Stars, gates and jars have one answer only. A gate is written from the way in; a jar's rows go down from its mouth.
export default [
  { "stop": 0, "kind": "well", "jars": [3, 5], "full": [0, 0], "want": 4, "par": 6 },
  { "stop": 0, "kind": "well", "jars": [4, 9], "full": [0, 0], "want": 6, "par": 8 },
  { "stop": 0, "kind": "well", "jars": [12, 7, 5], "full": [12, 0, 0], "want": 6, "dry": 1, "twice": 1, "par": 11 },
  { "stop": 1, "kind": "stars", "stars": [2, 5, 8, 11, 14, 17, 24, 26, 29], "start": 17, "end": 24, "par": 8 },
  { "stop": 1, "kind": "stars", "stars": [0, 1, 18, 19, 20, 25, 26, 29, 31, 32, 36, 37, 42, 44], "start": 25, "end": 29, "par": 13 },
  { "stop": 1, "kind": "stars", "stars": [7, 8, 9, 12, 18, 20, 21, 22, 27, 29, 30, 31, 33, 34, 35, 36, 39, 41, 44, 46], "start": 18, "end": 12, "par": 19 },
  { "stop": 2, "kind": "gate", "base": [0, 2, 0, 4], "cap": [5, 5, 5, 6], "entry": 3, "to": 5, "stones": [1, 2, 3, 4], "par": 4 },
  { "stop": 2, "kind": "gate", "base": [1, 1, 1, 2, 0, 0], "cap": [5, 5, 6, 5, 4, 4], "entry": 3, "to": 1, "stones": [1, 2, 2, 3, 3, 4], "par": 6 },
  { "stop": 2, "kind": "gate", "base": [1, 1, 0, 0, 0, 1, 4], "cap": [5, 5, 4, 4, 5, 5, 5], "entry": 3, "to": 4, "stones": [1, 2, 2, 3, 4, [2, 3]], "par": 6 },
  { "stop": 3, "kind": "jar", "W": 4, "H": 4, "off": [12, 15], "pieces": [[[0,0],[1,0],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[1,2]]], "par": 4 },
  { "stop": 3, "kind": "jar", "W": 5, "H": 5, "off": [20, 24], "pieces": [[[0,0],[0,1],[0,2]],[[0,0],[0,1],[0,2],[0,3],[1,0]],[[0,0],[1,0],[1,1],[2,0]],[[0,1],[1,0],[1,1]],[[0,2],[1,0],[1,1],[1,2],[2,0]],[[0,0],[1,0],[2,0]]], "par": 6 },
  { "stop": 3, "kind": "jar", "W": 5, "H": 6, "off": [8, 25, 29], "eye": 8, "pieces": [[[0,1],[1,0],[1,1],[1,2],[2,1]],[[0,2],[1,0],[1,1],[1,2]],[[0,0],[0,1],[0,2]],[[0,1],[1,1],[2,0],[2,1]],[[0,0],[0,1],[1,1]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[0,1],[1,1],[2,1]]], "par": 7 }
];
