import assert from 'node:assert/strict';
import {createEngine,stageIds} from '../04_PUZZLES/dragonwar1/003/engine.mjs';
import {createSession,validateSave} from '../04_PUZZLES/dragonwar1/003/session.mjs';
function solve(e){const n=e.definition().mirrors.length,w=[];for(let k=0;k<2**n;k++){let o=Array.from({length:n},(_,i)=>k>>i&1);if(e.evaluate(o).won)w.push(o)}if(w.length!==1)throw Error("not unique");return w[0]}
const s=createSession();for(const id of stageIds){assert.ok(s.dispatch({type:'stage',stageId:id}));const e=createEngine(id,'master'),w=solve(e);assert.ok(e.layoutId.startsWith('LASER-MASTER-'));for(let i=0;i<w.length;i++)if(s.snapshot().state.orientation[i]!==w[i])assert.ok(s.dispatch({type:'rotate',i}));assert.ok(s.snapshot().stageSolved);assert.ok(validateSave(s.serialize()));const r=createSession();assert.ok(r.restore(s.serialize()));assert.ok(r.snapshot().stageSolved);}assert.ok(s.isSolved());console.log('Laser Master replay verified');
