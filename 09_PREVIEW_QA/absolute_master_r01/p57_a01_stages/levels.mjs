// ABSOLUTE MASTER R01 — P57 option (ب), REVIEW ONLY. Not in routes.json, STAGE_CONFIG or the shipped file set.
// Three 5×5 grids from MINDLAB_P57_ART_PLAY_R01 (package 01bb05be…, engine.js shapes), expressed as clue runs for the
// UNCHANGED production engine 04_PUZZLES/dragonwar1/036/engine.js. Each has exactly one solution under production solve().
// Own id/version/levelId → production restore() refuses cross-loading with pz_pcrypt (deep-01) saves and vice versa.
const base={id:'pz_pcrypt_review_a01',name:'النقش المخفي — مراحل مراجعة A01',version:'A01-REVIEW-R01'};
export const levels=[
 {...base,levelId:'A01-01',rows:[[1],[3],[5],[1],[1]],cols:[[1],[2],[5],[2],[1]]},
 {...base,levelId:'A01-02',rows:[[1],[3],[5],[3],[1]],cols:[[1],[3],[5],[3],[1]]},
 {...base,levelId:'A01-03',rows:[[1,1],[2,2],[1,1,1],[1,1],[1,1]],cols:[[5],[1],[1],[1],[5]]}
];
export const saveKey=l=>'mindlab6:review:'+l.id+':'+l.levelId;
