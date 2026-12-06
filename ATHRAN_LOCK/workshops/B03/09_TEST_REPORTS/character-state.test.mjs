import {test} from 'node:test';
import assert from 'node:assert/strict';
import {characterView,chooseAsset} from '../03_SOURCE_CODE/character-state.mjs';
// These are unit tests of the presentation adapter, NOT play/Host tests.
for(const [id,leader] of [['ml10_07','ward'],['ml10_08','roaa'],['ml10_09','ward']]){
 const d={isSolved:()=>false},win={isSolved:()=>true};
 test(`${id} START`,()=>{const v=characterView(id,{type:'START'},d);assert.equal(v.leader,leader);assert.equal(v.pose,'welcome');assert.equal(v.discovery,null);assert.equal(v.showBoard,true)});
 test(`${id} INTERACT`,()=>{assert.equal(characterView(id,{type:'INTERACT',accepted:true},d).pose,'thinking');assert.throws(()=>characterView(id,{type:'INTERACT',accepted:false},d))});
 test(`${id} ERROR`,()=>{const v=characterView(id,{type:'ERROR',message:'قيد مخالف'},d);assert.equal(v.pose,'worried');assert.equal(v.dialogue,'قيد مخالف');assert.throws(()=>characterView(id,{type:'ERROR'},d))});
 test(`${id} HINT`,()=>{const v=characterView(id,{type:'HINT',message:'راجع القرينة'},d);assert.equal(v.pose,'curious');assert.equal(v.dialogue,'راجع القرينة');assert.equal(v.discovery,null)});
 test(`${id} SUCCESS gate`,()=>{assert.throws(()=>characterView(id,{type:'SUCCESS'},d));const v=characterView(id,{type:'INTERACT',accepted:true},win);assert.equal(v.pose,'happy');assert.ok(v.discovery);assert.equal(v.showBoard,false)});
 test(`${id} RESET/RESTORE`,()=>{assert.equal(characterView(id,{type:'RESET'},d).state,'START');assert.equal(characterView(id,{type:'RESTORE',hasMoves:true},d).state,'INTERACT');assert.equal(characterView(id,{type:'RESTORE'},win).state,'SUCCESS')});
 test(`${id} assets`,()=>{let v=characterView(id,{type:'START'},d);assert.equal(chooseAsset(v,{},'portrait.webp').status,'TEMPORARY_ORIGINAL_PORTRAIT_POSE_MISSING');assert.equal(chooseAsset(v,{},null).src,null);assert.equal(chooseAsset(v,{[leader+':welcome']:'welcome.webp'},null).status,'POSE_VERIFIED')});
}
