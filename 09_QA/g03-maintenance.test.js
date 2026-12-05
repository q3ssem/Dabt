import test from 'node:test';
import assert from 'node:assert/strict';
import {planPostUpdateCleanup,auditCleanOutput} from '../11_MAINTENANCE/post-update-cleanup.js';
import {engineeringPolicy,auditProductionInventory} from '../11_MAINTENANCE/release-channel.js';
const f=(path,sha256='a'.repeat(64),bytes=10)=>({path,sha256,bytes});
const old=f('packages/pz_a/v1/background.webp'),code=f('packages/pz_a/v1/driver.mjs'),shared=f('assets/generated/shared.webp'),fresh=f('packages/pz_a/v2/background.webp','b'.repeat(64),12);
const scenario=()=>({previous:[old,code,shared],next:[fresh,shared],output:[old,code,fresh,shared],references:[fresh.path,shared.path],referenceScanComplete:true});
test('maintenance identifies obsolete background and driver without deleting shared assets',()=>{
 const p=planPostUpdateCleanup(scenario());assert.equal(p.status,'REVIEW_REQUIRED');assert.deepEqual(p.removable.map(x=>x.path),[old.path,code.path]);assert.equal(p.reclaimableBytes,20);assert.equal(p.destructive,false);assert.equal(p.requiresOwnerApproval,true);
});
test('maintenance fails closed without complete reference evidence',()=>{
 const s=scenario();s.referenceScanComplete=false;assert.equal(planPostUpdateCleanup(s).removable.length,0);
 s.referenceScanComplete=true;s.references.push(old.path);const p=planPostUpdateCleanup(s);assert.equal(p.status,'BLOCKED');assert.equal(p.removable.length,0);assert(p.protectedFiles.includes(old.path));
});
test('maintenance detects missing or changed active bytes',()=>{
 const s=scenario();s.output=s.output.filter(x=>x.path!==fresh.path);assert.deepEqual(planPostUpdateCleanup(s).missing,[fresh.path]);assert.equal(planPostUpdateCleanup(s).removable.length,0);
 s.output.push(f(fresh.path));assert.deepEqual(planPostUpdateCleanup(s).mismatched,[fresh.path]);assert.equal(planPostUpdateCleanup(s).removable.length,0);
});
test('maintenance protects retained rollback files and unclassified data',()=>{
 const s=scenario(),unknown=f('packages/pz_a/unknown.bin'),save=f('player-data/save.json');s.output.push(unknown,save);s.previous.push(save);s.retained=[code.path];
 const p=planPostUpdateCleanup(s);assert.deepEqual(p.removable.map(x=>x.path),[old.path]);assert(p.protectedFiles.includes(save.path));assert(p.protectedFiles.includes(code.path));assert(p.unclassified.includes(unknown.path));
});
test('maintenance refuses stale candidate fingerprint and path traversal',()=>{
 const s=scenario();s.output[0]=f(old.path,'c'.repeat(64));assert(planPostUpdateCleanup(s).unclassified.includes(old.path));
 s.output.push(f('../save.json'));assert.throws(()=>planPostUpdateCleanup(s),/invalid inventory/);
});
test('release audit requires exact build inventory and complete reference coverage',()=>{
 const s=scenario();assert.equal(auditCleanOutput(s).pass,false);assert.deepEqual(auditCleanOutput(s).extras,[old.path,code.path]);s.output=[fresh,shared];assert.equal(auditCleanOutput(s).pass,true);s.referenceScanComplete=false;assert.equal(auditCleanOutput(s).pass,false);
});
test('engineering center is allowed in development and protected preview, omitted in production',()=>{
 assert.equal(engineeringPolicy('development').showControlCenter,true);assert.equal(engineeringPolicy('preview').requiresProtectedPreview,true);assert.equal(engineeringPolicy('production').includeDeveloperBundle,false);assert.throws(()=>engineeringPolicy('unknown'));
});
test('production inventory rejects private tools and evidence folders',()=>{
 assert.equal(auditProductionInventory(['index.html','packages/pz_a/v2/driver.mjs']).pass,true);
 const p=auditProductionInventory(['engineering/index.html','assets/control-center.js','09_QA/report.json','index.html']);assert.equal(p.pass,false);assert.equal(p.blocked.length,3);
});
