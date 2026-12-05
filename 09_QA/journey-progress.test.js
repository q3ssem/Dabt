import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {projectJourneys} from '../03_APPLICATION/journey-progress.js';
const catalog=JSON.parse(readFileSync(new URL('../03_APPLICATION/content/routes.json',import.meta.url),'utf8'));
const empty=JSON.parse(readFileSync(new URL('../03_APPLICATION/content/journey-contract.json',import.meta.url),'utf8'));
// Synthetic bindings only: these test fixtures do NOT approve historical station/runtime mappings.
const a={stationId:'sea7_0',chapterId:'seven_seas',scope:'campaign',runtimeId:'pz_laser',runtimeVersion:'fixture-1',bindingRevision:'r1',approval:'approved'};
const b={...a,stationId:'ml10_01',chapterId:'side',scope:'side'};
const evidence=(binding,id)=>({id,stationId:binding.stationId,chapterId:binding.chapterId,scope:binding.scope,bindingRevision:binding.bindingRevision,approval:'approved',kind:'evidence',title:'شاهد تجريبي',text:'نص اختبار فقط'});
const receipt=(binding,receiptId='proof-a')=>({kind:'station-completion',stationId:binding.stationId,chapterId:binding.chapterId,scope:binding.scope,runtimeId:binding.runtimeId,runtimeVersion:binding.runtimeVersion,bindingRevision:binding.bindingRevision,receiptId});
const contract={schemaVersion:1,bindings:[a,b],discoveries:[evidence(a,'test_a'),evidence(b,'test_b')]};
const chapter=(result,id)=>result.chapters.find(c=>c.id===id);
test('G03 empty production journey contract preserves 85 station identities without granting progress',()=>{
 const r=projectJourneys(catalog,empty,[receipt(a),{kind:'library-achievement',runtimeId:'pz_laser'}]);
 assert.deepEqual(r.chapters.map(c=>c.total),[21,19,21,24]);assert(r.chapters.every(c=>c.completed===0&&c.journal.length===0));assert.equal(r.excludedCount,2);
});
test('G03 library achievement never completes a station or exposes journal text',()=>{
 const r=projectJourneys(catalog,contract,[{kind:'library-achievement',runtimeId:a.runtimeId}]);
 assert(r.chapters.every(c=>c.completed===0&&c.journal.length===0));
});
test('G03 shared runtime requires separate station receipts for campaign and side journey',()=>{
 let r=projectJourneys(catalog,contract,[receipt(a)]);
 assert.equal(chapter(r,'seven_seas').completed,1);assert.equal(chapter(r,'side').completed,0);
 assert.deepEqual(chapter(r,'seven_seas').journal.map(x=>x.id),['test_a']);assert.deepEqual(chapter(r,'side').journal,[]);
 r=projectJourneys(catalog,contract,[receipt(a),receipt(b,'proof-b')]);
 assert.equal(chapter(r,'side').completed,1);assert.equal(chapter(r,'seven_seas').completed,1);
});
test('G03 duplicate receipts do not duplicate completion or discovery',()=>{
 const r=projectJourneys(catalog,contract,[receipt(a),receipt(a),receipt(a,'proof-a2')]);
 assert.equal(chapter(r,'seven_seas').completed,1);assert.equal(chapter(r,'seven_seas').journal.length,1);
});
test('G03 mismatched scope chapter runtime version or revision cannot complete a station',()=>{
 const r=projectJourneys(catalog,contract,[{...receipt(a),scope:'side'},{...receipt(a),chapterId:'side'},{...receipt(a),runtimeId:'pz_river'},{...receipt(a),runtimeVersion:'stale'},{...receipt(a),bindingRevision:'r0'}]);
 assert.equal(r.excludedCount,5);assert(r.chapters.every(c=>c.completed===0&&c.journal.length===0));
});
test('G03 refuses receipt replay across different stations',()=>{
 assert.throws(()=>projectJourneys(catalog,contract,[receipt(a),receipt(b)]),/reused across stations/);
});
test('G03 rejects unapproved duplicate hidden or wrongly scoped bindings',()=>{
 const hidden=catalog.puzzles.find(p=>p.visibility!=='normal').id;
 for(const bindings of [[{...a,approval:'pending'}],[a,a],[{...a,runtimeId:hidden}],[{...a,scope:'side'}],[{...a,stationId:'ml10_15'}]]){
  assert.throws(()=>projectJourneys(catalog,{schemaVersion:1,bindings,discoveries:[]},[]));
 }
});
test('G03 rejects undisclosed content linked to wrong station context or revision',()=>{
 for(const d of [{...evidence(a,'x'),chapterId:'side'},{...evidence(a,'x'),approval:'pending'},{...evidence(a,'x'),bindingRevision:'r0'}]){
  assert.throws(()=>projectJourneys(catalog,{schemaVersion:1,bindings:[a],discoveries:[d]},[]));
 }
});
test('G03 projection does not mutate the catalog, contract or receipts',()=>{
 const receipts=[receipt(a)],before=JSON.stringify([catalog,contract,receipts]);
 projectJourneys(catalog,contract,receipts);assert.equal(JSON.stringify([catalog,contract,receipts]),before);
});
