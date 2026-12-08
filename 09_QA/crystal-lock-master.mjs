import assert from 'node:assert/strict';
import * as E from '../04_PUZZLES/dragonwar1/032/engine.js';
import {createModel} from '../04_PUZZLES/dragonwar1/032/model.mjs';
import {createStagePolicy} from '../03_APPLICATION/ui/stage-policy.js';
const codes=[];for(let a=0;a<10;a++)for(let b=0;b<10;b++)for(let c=0;c<10;c++)for(let d=0;d<10;d++)if(new Set([a,b,c,d]).size===4)codes.push([a,b,c,d]);
function solution(def){let w=codes.filter(code=>E.solved({code,checked:true},def));if(w.length!==1)throw Error("not unique");return w[0]}
const s=createModel(),p=createStagePolicy('pz_lock',s.serialize());for(const {stageId} of s.stages){const a={type:'stage',stageId};assert.ok(p.allow(a));assert.ok(s.dispatch(a).ok);assert.ok(s.layoutKey().startsWith('LOCK-MASTER-'));for(const value of solution(s.definition()))assert.ok(s.dispatch({type:'digit',value}).ok);assert.ok(s.dispatch({type:'check'}).ok&&s.stageWon());assert.ok(p.capture(s.serialize(),true).earned.includes(stageId));const r=createModel();assert.ok(r.restore(s.serialize())&&r.stageWon());}assert.ok(s.isSolved()&&p.info().all);console.log('Lock Master replay and gate verified');
