// R02.3.1e: real engine and persistence migration regression (Node).
import assert from 'node:assert/strict';
import {STAGES} from '../04_PUZZLES/dragonwar1/004/stages.mjs';
import {MASTER_STAGES} from '../04_PUZZLES/dragonwar1/004/master-stages.mjs';
import {createState,normalize} from '../04_PUZZLES/dragonwar1/004/state.mjs';
import * as eng from '../04_PUZZLES/dragonwar1/004/engine.module.mjs';
import {readFileSync} from 'node:fs';
const bank=JSON.parse(readFileSync(new URL('./RUSH_MASTER_CANDIDATE.json',import.meta.url),'utf8'));
const stages=STAGES,master=MASTER_STAGES,clone=structuredClone,runtime={createState,normalize};
const key=a=>a.map(c=>c[c[3]?0:1]).join('');
function solve(st){const q=[{cars:st.cars,parent:-1,move:null}],seen=new Set([key(st.cars)]);for(let j=0;j<q.length&&j<220000;j++){const v=q[j],b=eng.bounds(v.cars,0,st.gates);if(b.exit){const moves=[[0,b.right+1]];for(let k=j;q[k].parent>=0;k=q[k].parent)moves.push(q[k].move);return moves.reverse()}for(let i=0;i<v.cars.length;i++){const b=eng.bounds(v.cars,i,st.gates);for(let n=b.left;n<=b.right;n++){if(!n)continue;const t=eng.next(v.cars,i,n,st.gates),k=key(t.cars);if(!seen.has(k)){seen.add(k);q.push({cars:t.cars,parent:j,move:[i,n]})}}}}throw Error("unproved "+st.id)}
let checks=0;const check=(x,m)=>{assert.ok(x,m);checks++};
const fresh=runtime.createState();check(fresh.serialize().schemaVersion===3,'schema');check(fresh.engine.stage.layoutId==='RUSH-MASTER-01','fresh master');check(!fresh.action({type:'selectStage',stageId:stages[1].id}),'no skip');
for(let i=0;i<20;i++){check(eng.validateStage(master[i]),'valid');if(i)check(fresh.action({type:'selectStage',stageId:stages[i].id}),'unlock');const moves=solve(master[i]);check(moves.length===bank.proofs[i].minimumMoves,'minimum');for(const [j,n] of moves)check(fresh.action({type:'move',i:j,n}),'move');const reload=createState();check(reload.restore(fresh.serialize())&&reload.engine.won&&reload.completed===i+1&&reload.engine.stage.layoutId===master[i].layoutId,'reload');}
check(fresh.isSolved(),'final');
const oldJournal=solve(stages[0]),partial=solve(stages[1]).slice(0,1),id0=stages[0].id,id1=stages[1].id,at=Date.now();
const v2={schemaVersion:2,puzzleId:'pz_rush',currentStageId:id1,completedStages:[id0],completionProofs:{[id0]:{solvedJournal:oldJournal,bestMoves:oldJournal.length,completedAt:at}},rewardsClaimed:[id0],stageStates:{[id0]:{journal:oldJournal,moves:oldJournal.length,hintsUsed:0,won:true,updatedAt:at},[id1]:{journal:partial,moves:1,hintsUsed:0,won:false,updatedAt:at}},migratedFromLegacy:false,legacyBackup:null};
const migrated=createState();check(migrated.restore(v2),'v2');check(migrated.engine.moves===1&&!migrated.engine.stage.layoutId,'old active');assert.deepEqual(migrated.serialize().completionProofs,v2.completionProofs);assert.deepEqual(migrated.serialize().stageStates,v2.stageStates);assert.deepEqual(migrated.serialize().rewardsClaimed,v2.rewardsClaimed);
for(const [i,n] of solve(stages[1]).slice(1))check(migrated.action({type:'move',i,n}),'old finish');check(migrated.action({type:'selectStage',stageId:stages[2].id}),'next');check(migrated.engine.stage.layoutId==='RUSH-MASTER-03','master transition');const re=createState();check(re.restore(migrated.serialize()),'mixed reload');check(re.action({type:'selectStage',stageId:id0})&&re.engine.won&&!re.engine.stage.layoutId,'old revisit');
const bad=clone(migrated.serialize());bad.legacyStageIds=['nonexistent'];check(normalize(bad)===null,'invalid ids');bad.legacyStageIds=[];bad.layoutBank='unknown';check(normalize(bad)===null,'invalid bank');const legacy=createState();check(legacy.restore({v:1,journal:solve(stages.at(-1)),won:true}),'v1');check(legacy.isSolved()&&legacy.engine.won&&!legacy.engine.stage.layoutId&&normalize(legacy.serialize())!==null,'legacy retained');console.log('Rush master regression:',checks,'checks + exact v2 proof/journal/reward equality');
