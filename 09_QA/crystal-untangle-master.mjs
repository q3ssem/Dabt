import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createModel} from '../04_PUZZLES/dragonwar1/062/model.mjs';
import {createStagePolicy} from '../03_APPLICATION/ui/stage-policy.js';
const bank=JSON.parse(readFileSync(new URL('./UNTANGLE_MASTER_CANDIDATE.json',import.meta.url),'utf8'));const s=createModel(),p=createStagePolicy('pz_untangle',s.serialize());for(const row of bank.stages){const a={type:'stage',stageId:row.stageId};assert.ok(p.allow(a));assert.ok(s.dispatch(a).ok);for(const a of row.qaActions)assert.ok(s.dispatch(a).ok);assert.ok(s.stageWon());assert.ok(p.capture(s.serialize(),true).earned.includes(row.stageId));const r=createModel();assert.ok(r.restore(s.serialize())&&r.stageWon());assert.ok(s.dispatch({type:'undo'}).ok&&!s.stageWon());assert.ok(s.dispatch({type:'redo'}).ok&&s.stageWon());}assert.ok(s.isSolved()&&p.info().all);console.log('untangle Master verified');
