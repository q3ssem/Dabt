const definition = {
  "kind": "lights",
  "n": 6,
  "blocks": [
    19,
    24,
    26,
    27
  ],
  "initial": [
    1,
    3,
    4,
    5,
    6,
    7,
    9,
    11,
    13,
    14,
    16,
    17,
    22,
    23,
    25,
    28,
    29,
    35
  ],
  "expert": {
    "levelId": "R03.9-EXPERT",
    "initial": [
      0,
      1,
      2,
      3,
      5,
      8,
      9,
      11,
      13,
      14,
      15,
      16,
      17,
      18,
      20,
      21,
      28,
      34
    ]
  }
};

export default definition;
// W02 R03 original full-grid bank, separate from protected four-stone challenges.
export const sourceBank=[{"n":3,"on":[0,1,1,0,1,0,1,0,0],"min":3},{"n":4,"on":[1,0,0,1,1,1,0,1,0,0,1,0,0,0,0,0],"min":3},{"n":4,"on":[1,0,1,0,0,1,0,0,1,1,1,0,1,0,0,0],"min":5},{"n":5,"on":[0,1,0,0,0,1,1,1,1,1,1,0,1,1,1,0,0,0,0,0,0,0,0,1,1],"min":5},{"n":5,"on":[1,1,0,0,0,1,0,0,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1],"min":7},{"n":5,"on":[1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,0,0,0,1,0,0,0,1,0,0],"min":9},{"n":6,"on":[1,1,0,0,1,1,0,0,1,0,0,1,1,1,1,1,0,1,1,1,1,0,0,0,1,1,1,1,0,1,0,1,0,0,1,1],"min":9},{"n":6,"on":[1,1,0,0,1,1,0,0,0,0,0,1,1,0,0,0,0,1,1,1,0,1,0,0,1,1,0,0,0,1,0,1,0,0,0,0],"min":12}];
export const levels={classic:definition,expert:{...definition,...definition.expert}};
sourceBank.forEach((s,i)=>{levels['w02-r03-'+(i+1)]={kind:'lights',n:s.n,blocks:[],initial:s.on.flatMap((v,j)=>v?[j]:[]),levelId:'W02-R03-L'+(i+1),minimum:s.min};});
export const choices=[['classic','التحدي الأصلي'],['expert','المحترفون'],...sourceBank.map((_,i)=>['w02-r03-'+(i+1),'مرحلة '+(i+1)])];
