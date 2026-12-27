// the boards that stayed after they were weighed (kinds/weigh.mjs), from the easier to the harder. The board and its moves are laid out in rules.js; sol is one shortest way.
export default [
  {"par":12,"X":12,"P":11,"car":9,"rails":[{"fix":9,"bites":[8,-1],"rests":[6,0,3],"at":0,"goal":6,"hold":[0,0]},{"fix":11,"bites":[-3,8],"rests":[5,1,3],"at":1,"goal":5,"hold":[0,0]}],"sol":[[1,1],["s",8],[0,1],["s",11],[0,1],[1,1],["s",0],[1,1],["s",2],[0,1],[1,1],["s",5]]},
  {"par":13,"X":12,"P":11,"car":7,"rails":[{"fix":3,"bites":[0,-4],"rests":[12,8,1],"at":12,"goal":1,"hold":[0,0]},{"fix":7,"bites":[4,-4],"rests":[5,3,11],"at":11,"goal":3,"hold":[0,0]}],"sol":[[1,1],["s",8],[0,1],["s",4],[0,1],["s",8],[0,1],["s",1],[0,1],[1,1],["s",9],[1,1],["s",7]]},
  {"par":14,"X":12,"P":11,"car":0,"rails":[{"fix":1,"bites":[-7,4],"rests":[5,12,7],"at":5,"goal":12,"hold":[0,0]},{"fix":6,"bites":[-3,4],"rests":[2,3,4,10],"at":10,"goal":2,"hold":[0,0]}],"sol":[["s",9],[0,1],["s",11],[0,1],["s",7],[1,1],["s",0],[0,1],[1,1],["s",5],[0,1],["s",7],[1,1],["s",6]]},
  {"par":15,"X":12,"P":11,"car":2,"rails":[{"fix":9,"bites":[-3,6],"rests":[1,8],"at":8,"goal":1,"hold":[0,0]},{"fix":9,"bites":[5,-5],"rests":[1,10,7,5],"at":7,"goal":1,"hold":[0,0]}],"sol":[[1,1],["s",5],[0,1],["s",0],[0,0],[0,1],[1,1],["s",9],[0,1],[0,0],["s",7],[0,1],["s",10],[1,1],["s",6]]},
];
