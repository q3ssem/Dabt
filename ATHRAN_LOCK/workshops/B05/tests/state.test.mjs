import test from 'node:test';import assert from 'node:assert/strict';import {characterModel,POSES} from '../character.mjs';
for(const id of ['ml10_13','ml10_14','ml10_16']){
 for(const [kind,pose] of Object.entries(POSES))test(`${id} ${kind}`,()=>{let m=characterModel(id,{kind,solved:kind==='SUCCESS',message:'قرينة تجريبية'});assert.equal(m.phase,kind);assert.equal(m.pose,pose);assert.equal(m.assetStatus,'PORTRAIT_FALLBACK');assert.match(m.src,/ward_portrait.webp$/);assert.ok(m.text);});
 test(`${id} reset/restore`,()=>{assert.equal(characterModel(id,{kind:'RESET',solved:false}).phase,'START');assert.equal(characterModel(id,{kind:'RESTORE',solved:false,hasProgress:true}).phase,'INTERACT');assert.equal(characterModel(id,{kind:'RESTORE',solved:true}).phase,'SUCCESS');});
 test(`${id} reject false victory`,()=>assert.throws(()=>characterModel(id,{kind:'SUCCESS',solved:false})));
 test(`${id} require specific hint/error`,()=>{assert.throws(()=>characterModel(id,{kind:'HINT',solved:false}));assert.throws(()=>characterModel(id,{kind:'ERROR',solved:false}));});
}
test('deleted ID rejected',()=>assert.throws(()=>characterModel('ml10_15',{kind:'START',solved:false})));
