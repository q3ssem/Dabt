// V02 / P21 independent engine QA. Run from repository root: node 09_QA/V02/p21-engine-audit.mjs
// Pinned source: 202bae0359d049df07296a2d258d2235ce83995c
import assert from 'node:assert/strict';
import {mkdtemp, copyFile, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
// Local ESM scope only: production modules and package metadata stay byte-identical.
const work=await mkdtemp(join(tmpdir(),'mindlab-v02-p21-'));
try {
 await writeFile(join(work,'package.json'),'{"type":"module"}\n');
 const source=new URL('../../04_PUZZLES/dragonwar1/062/',import.meta.url);
 for(const file of ['engine.js','model.mjs','master-stages.mjs','stages.mjs','kind.mjs'])
  await copyFile(new URL(file,source),join(work,file));
 const load=file=>import(pathToFileURL(join(work,file)).href);
 const {createEngine}=await load('engine.js');
 const {createModel}=await load('model.mjs');
 const {default:masters}=await load('master-stages.mjs');
 const {default:classics}=await load('stages.mjs');
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const same=(a,b)=>assert.deepEqual(a,b);
const basic=[], victory=[];
for(const stage of masters){
 const d=stage.definition, model=createModel();
 assert(model.dispatch({type:'stage',stageId:stage.stageId}).ok);
 const before=model.viewSnapshot();
 assert(before.count>0);
 const invalid=[{type:'move',index:-1,x:100,y:100},{type:'move',index:0,x:0,y:100},{type:'move',index:0,x:NaN,y:100},{type:'move',index:0,x:d.start[1][0],y:d.start[1][1]}];
 for(const a of invalid)assert(!model.dispatch(a).ok);
 same(model.viewSnapshot(),before);
 let action;
 for(let x=30;x<=370&&!action;x+=20)for(let y=30;y<=490&&!action;y+=20)if(d.start.slice(1).every(p=>dist(p,[x,y])>=51)&&dist(d.start[0],[x,y])>1)action={type:'move',index:0,x,y};
 assert(action);assert(model.dispatch(action).ok);
 const after=model.viewSnapshot(), fresh=createModel();
 assert(fresh.restore(model.serialize()));same(fresh.viewSnapshot(),after);
 assert(model.dispatch({type:'undo'}).ok);same(model.viewSnapshot(),before);
 assert(model.dispatch({type:'redo'}).ok);same(model.viewSnapshot(),after);
 assert(model.dispatch({type:'reset'}).ok);same(model.viewSnapshot(),before);
 basic.push({stage:stage.stage,initialConflicts:before.count,rejected:4});
}
for(const s of classics){
 const model=createModel();
 assert(model.restore({schema:2,selected:s.stageId,records:{[s.stageId]:{actions:[],redo:[],hints:0,completion:null}}}));
 same(model.definition(),s.definition);
}
const model=createModel();
for(const s of masters){
 assert(model.dispatch({type:'stage',stageId:s.stageId}).ok);
 const d=s.definition,n=d.start.length;
 const target=Array.from({length:n},(_,i)=>i===n-1?[200,260]:[Math.round(200+155*Math.cos(i*2*Math.PI/(n-1))),Math.round(260+205*Math.sin(i*2*Math.PI/(n-1)))]);
 assert.equal(createEngine({...d,start:target}).snapshot().count,0);
 const actions=[];
 function move(i,p){const a={type:'move',index:i,x:p[0],y:p[1]};assert(model.dispatch(a).ok);actions.push(a);}
 for(let i=0;i<n&&!model.stageWon();i++){
  let points=model.viewSnapshot().points;
  const blockers=points.map((p,j)=>j!==i&&dist(p,target[i])<51?j:-1).filter(j=>j>=0);
  for(const j of blockers){
   points=model.viewSnapshot().points;
   let buffer;
   for(let x=25;x<=375&&!buffer;x+=10)for(let y=25;y<=495&&!buffer;y+=10)if(points.every((p,k)=>k===j||dist(p,[x,y])>=51)&&target.every(p=>dist(p,[x,y])>=51))buffer=[x,y];
   assert(buffer);move(j,buffer);if(model.stageWon())break;
  }
  if(!model.stageWon()&&dist(model.viewSnapshot().points[i],target[i])>0)move(i,target[i]);
 }
 assert(model.stageWon());assert.equal(model.viewSnapshot().count,0);
 const fresh=createModel();assert(fresh.restore(model.serialize()));assert(fresh.stageWon());
 victory.push({stage:s.stage,moves:actions.length,actions});
}
assert(model.isSolved());assert.equal(model.snapshot().completed.length,masters.length);
console.log(JSON.stringify({basic,classicSchema2:classics.length,victory,totalMoves:victory.reduce((a,b)=>a+b.moves,0),allSolved:model.isSolved()},null,2));

} finally { await rm(work,{recursive:true,force:true}); }
