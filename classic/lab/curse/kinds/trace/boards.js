// five boards from gen.mjs, from the easier to the harder, chosen by weigh.mjs. The board and its moves are laid out in rules.js; sol is one shortest way.
export default [
  {"par":8,"need":".dudduxduu.","prints":[{"row":0,"teeth":"d..","at":1},{"row":0,"teeth":".uu","at":4},{"row":1,"teeth":".u.d","at":4},{"row":2,"teeth":".udd..","at":1}],"sol":[[0,0],[3,0],[2,3],[1,7],[2,4],[3,1],[0,1],["f",11]]},
  {"par":9,"need":".dudxduudu.","prints":[{"row":0,"teeth":"d.","at":1},{"row":0,"teeth":".u.","at":7},{"row":1,"teeth":".udu","at":3},{"row":2,"teeth":"ud.d.","at":2}],"sol":[[0,0],[3,1],[2,2],[1,3],[2,6],[1,5],[3,2],[0,1],["f",11]]},
  {"par":10,"need":".ddxuudddo.","prints":[{"row":0,"teeth":"dd","at":6},{"row":0,"teeth":"..d","at":8},{"row":1,"teeth":".u.d.","at":4},{"row":2,"teeth":"..udd","at":3}],"sol":[[2,3],[3,2],[2,2],[3,1],[0,1],[1,6],[3,2],[2,3],[3,3],["f",11]]},
  {"par":12,"need":".doduxuduo.","prints":[{"row":0,"teeth":".d.","at":2},{"row":0,"teeth":".u","at":5},{"row":1,"teeth":"du..d..","at":1},{"row":2,"teeth":".ud..d","at":3}],"sol":[[1,6],[3,4],[1,7],[0,4],[2,3],[3,5],[1,8],[2,4],[0,0],[2,3],[1,7],["f",11]]},
  {"par":15,"need":".uouxddddu.","prints":[{"row":0,"teeth":"du.","at":0},{"row":0,"teeth":"u.","at":8},{"row":1,"teeth":"u.....","at":0},{"row":2,"teeth":".d..d.","at":2},{"row":3,"teeth":"dd.u","at":2}],"sol":[[1,9],[3,3],[4,3],[3,4],[4,4],[0,3],[4,3],[3,3],[4,1],[3,0],[4,6],[3,4],[0,0],[2,3],["f",11]]},
];
