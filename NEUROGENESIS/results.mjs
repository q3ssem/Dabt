// TITAN II — local brain-game results, isolated from story progress and puzzle saves.
// Key: mindlab6:brain-results:v1 (never mindlab6:progress:* or station saves). One record per
// finished round (game+seed+level+mode dedupe); per game: rounds, last result, best accuracy.
// Local only: no network, no identifiers beyond the game id.
export const BRAIN_RESULTS_KEY='mindlab6:brain-results:v1';
const recorded=new Set();
function accuracy(r){
 for(const [c,t] of [['correct','total'],['ordinaryCorrect','ordinaryTotal']])if(Number.isFinite(r?.[c])&&Number.isFinite(r?.[t])&&r[t]>0)return r[c]/r[t];
 if(Number.isFinite(r?.accuracy))return r.accuracy;if(typeof r?.won==='boolean')return r.won?1:0;return null;
}
export function readBrainResults(storage=globalThis.localStorage){try{const x=JSON.parse(storage.getItem(BRAIN_RESULTS_KEY)??'null');return x?.version===1?x:{version:1,games:{}}}catch{return {version:1,games:{}}}}
// Preserve the radar's native score separately; it is not generic accuracy.
function radarScore(r){
 const score=r?.score,max=r?.max;
 return Number.isSafeInteger(score)&&Number.isSafeInteger(max)&&max>0&&max<=16&&score>=0&&score<=max?{score,max}:null;
}
export function readRadarScore(ledger){return radarScore(ledger?.games?.NG16?.last?.radarScore)}
// Last estimate counts are the original trial values, not best accuracy or progress.
function estimateCounts(r){
 const estimate=r?.estimate,actual=r?.actual;
 const valid=n=>Number.isSafeInteger(n)&&n>=1&&n<=64;
 return valid(estimate)&&valid(actual)?{estimate,actual}:null;
}
export function readEstimateRelativeError(ledger){
 const counts=estimateCounts(ledger?.games?.NG24?.last?.estimateCounts);
 return counts?Math.abs(counts.estimate-counts.actual)/counts.actual:null;
}
// Native completed memory-room counts; not generic accuracy.
function palaceRecall(recalled,total,level){
 return Number.isInteger(level)&&level>=1&&level<=3&&total===4+2*level&&Number.isSafeInteger(recalled)&&recalled>=0&&recalled<=total?{recalled,total}:null;
}
export function readPalaceRecall(ledger){
 const last=ledger?.games?.NG04?.last;
 return palaceRecall(last?.palaceRecall?.recalled,last?.palaceRecall?.total,last?.level);
}
// Native navigation moves for the most recent round; not generic accuracy.
function cityNavigation(correctMoves,totalMoves,level){
 return Number.isInteger(level)&&level>=1&&level<=3&&totalMoves===3+level&&Number.isSafeInteger(correctMoves)&&correctMoves>=0&&correctMoves<=totalMoves?{correctMoves,totalMoves}:null;
}
export function readCityNavigation(ledger){
 const last=ledger?.games?.NG08?.last;
 return cityNavigation(last?.cityNavigation?.correctMoves,last?.cityNavigation?.totalMoves,last?.level);
}
// Persist the score pair rendered by these ten labs without redefining accuracy.
// NG04, NG08, NG16 and NG24 keep their existing native schemas and readers.
const nativeScoreGames=new Set(['NG03','NG06','NG07','NG09','NG10','NG13','NG15','NG17','NG22','NG25']);
function nativeScore(r){
 const {score,max}=r;
 return Number.isSafeInteger(score)&&Number.isSafeInteger(max)&&max>0&&score>=0&&score<=max
  ?{kind:'score',score,max}:null;
}
export function recordBrainRound(v,storage=globalThis.localStorage){
 if(v?.phase!=='done'||!v.result)return false;
 const key=[v.id,v.seed,v.level,v.mode].join(':');if(recorded.has(key))return false;recorded.add(key);
 try{
  const d=readBrainResults(storage),g=d.games[v.id]??={rounds:0,best:null,last:null};
  const acc=accuracy(v.result);g.rounds++;g.last={level:v.level,mode:v.mode??null,accuracy:acc,at:Date.now()};
  if(v.id==='NG04'){
   const result=palaceRecall(v.result.score,v.result.max,v.level);
   if(result&&v.result.correct===(result.recalled===result.total))g.last.palaceRecall=result;
  }
  if(v.id==='NG08'){
   const result=cityNavigation(v.result.score,v.result.max,v.level);
   if(result&&v.result.correct===(result.correctMoves===result.totalMoves))g.last.cityNavigation=result;
  }
  if(v.id==='NG16'){const native=radarScore(v.result);if(native)g.last.radarScore=native;}
  if(v.id==='NG24'){
   const counts=estimateCounts(v.result);
   if(counts){
    const difference=Math.abs(counts.estimate-counts.actual);
    if(v.result.absoluteError===difference&&v.result.relativeError===difference/counts.actual)g.last.estimateCounts=counts;
   }
  }
  if(nativeScoreGames.has(v.id)){const native=nativeScore(v.result);if(native)g.last.measurement=native;}
  if(acc!==null&&(g.best===null||acc>g.best.accuracy))g.best={level:v.level,accuracy:acc};
  storage.setItem(BRAIN_RESULTS_KEY,JSON.stringify(d));return true;
 }catch{return false}
}
