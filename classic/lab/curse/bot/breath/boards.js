// the boards that stayed after they were weighed (kinds/weigh.mjs), from the easier to the harder. The board and its moves are laid out in rules.js; sol is one shortest way.
export default [
  {"par":9,"caps":[3,4,2],"air":[0,0,0],"need":[2,3,3],"ports":[["in",[0,1,2]],["out",[2],0],["out",[1,2],1],["out",[0],2]],"at":0,"sol":["p","p","p",1,"p",2,"p",3,"p"]},
  {"par":12,"caps":[3,4,3],"air":[0,0,0],"need":[1,3,3],"ports":[["out",[2],0],["out",[0,2],1],["out",[1],2],["in",[0,1,2]]],"at":0,"sol":[3,"p",0,"p",3,"p",1,"p",3,"p",2,"p"]},
  {"par":13,"caps":[2,3,4],"air":[0,0,0],"need":[2,1,5],"ports":[["out",[1],0],["out",[0],1],["out",[1,2],2],["in",[0,2]],["in",[1,2]]],"at":0,"sol":[3,"p",4,"p","p",0,"p",1,"p",4,"p",2,"p"]},
  {"par":14,"caps":[4,3,3],"air":[0,0,0],"need":[3,2,5],"ports":[["out",[2],0],["out",[0,2],1],["out",[1,2],2],["in",[0,2]],["in",[1,2]]],"at":0,"sol":[3,"p","p",4,"p",0,"p",1,"p",4,"p","p",2,"p"]},
];
