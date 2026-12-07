// CRYSTAL R02.2: read-only summary of visible brain cards.
export function summarizeBrainGames(games,visibleIds){
 const result=[];
 for(const id of new Set(visibleIds)){
  const g=games&&Object.hasOwn(games,id)?games[id]:null;
  if(!g||!Number.isSafeInteger(g.rounds)||g.rounds<1)continue;
  const best=g.best?.accuracy,last=g.last?.at;
  result.push({id,rounds:g.rounds,best:Number.isFinite(best)&&best>=0&&best<=1?best:null,at:Number.isFinite(last)&&last>=0?last:null});
 }
 const last=result.filter(g=>g.at!==null).sort((a,b)=>b.at-a.at)[0]?.id??null;
 return {games:result,rounds:result.reduce((n,g)=>n+g.rounds,0),last};
}
