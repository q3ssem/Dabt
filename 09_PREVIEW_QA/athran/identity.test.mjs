// QA only: identity migration edge cases (conflict, corrupt envelope, duplicate progress, idempotence).
import test from 'node:test';import assert from 'node:assert/strict';
import {migrateLegacyIds} from '../../ATHRAN/regenesis/production/identity.mjs';
const mem=init=>{const m=new Map(Object.entries(init));return {m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const env=(id,state)=>JSON.stringify({schemaVersion:1,id,version:'ENGINE_LOCK',state,pendingCompletion:false});
test('moves a save and a progress entry once',()=>{const s=mem({'mindlab6:pz_qa_b06_17':env('pz_qa_b06_17',{a:1}),'mindlab6:progress:v1':'["pz_qa_b06_17","pz_ml10_01"]'});
 const r=migrateLegacyIds(s);assert.equal(r.saves.length,1);assert.equal(JSON.parse(s.getItem('mindlab6:pz_ml10_17')).id,'pz_ml10_17');assert.deepEqual(JSON.parse(s.getItem('mindlab6:pz_ml10_17')).state,{a:1});
 assert.equal(s.getItem('mindlab6:pz_qa_b06_17'),null);assert.deepEqual(JSON.parse(s.getItem('mindlab6:progress:v1')),['pz_ml10_17','pz_ml10_01']);
 assert.deepEqual(migrateLegacyIds(s),{saves:[],progress:[],conflicts:[],errors:[]});});
test('conflict keeps both, new wins, nothing destroyed',()=>{const s=mem({'mindlab6:pz_qa_b06_18':env('pz_qa_b06_18',{old:1}),'mindlab6:pz_ml10_18':env('pz_ml10_18',{new:1})});
 const r=migrateLegacyIds(s);assert.equal(r.conflicts.length,1);assert.deepEqual(JSON.parse(s.getItem('mindlab6:pz_ml10_18')).state,{new:1});assert.notEqual(s.getItem('mindlab6:pz_qa_b06_18'),null);});
test('progress with both ids is de-duplicated',()=>{const s=mem({'mindlab6:progress:v1':'["pz_qa_b06_19","pz_ml10_19"]'});migrateLegacyIds(s);assert.deepEqual(JSON.parse(s.getItem('mindlab6:progress:v1')),['pz_ml10_19']);});
test('corrupt or foreign envelope is reported and left alone',()=>{const s=mem({'mindlab6:pz_qa_b06_17':'{"id":"other","state":1}'});const r=migrateLegacyIds(s);assert.equal(r.errors.length,1);assert.notEqual(s.getItem('mindlab6:pz_qa_b06_17'),null);assert.equal(s.getItem('mindlab6:pz_ml10_17'),null);});
