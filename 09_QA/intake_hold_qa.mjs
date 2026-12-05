// Grand Final QA — package intake (every rejection path) and Atheran HOLD (no unlock possible).
// Synthetic packages are made in a temp dir; nothing in the repo is modified except reading.
import {mkdtempSync,writeFileSync,readFileSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {projectJourneys} from '../03_APPLICATION/journey-progress.js';

const root=new URL('../',import.meta.url).pathname,dir=mkdtempSync(join(tmpdir(),'intake-')),inbox=join(dir,'inbox');
execFileSync('mkdir',['-p',inbox]);
const zip=(name,entries)=>execFileSync('python3',['-I','-c',`import zipfile,sys,json
z=zipfile.ZipFile(sys.argv[1],'w')
for n,t in json.loads(sys.argv[2]).items(): z.writestr(n,t)
z.close()`,join(inbox,name),JSON.stringify(entries)]);
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
zip('good.zip',{'MANIFEST.json':JSON.stringify({package:'T',files:[]}),'art/a.webp':'x'});
zip('evil.zip',{'MANIFEST.json':'{}','../escape.txt':'x'});
zip('badman.zip',{'MANIFEST.json':'{not json'});
writeFileSync(join(inbox,'notzip.zip'),'this is not a zip at all');
writeFileSync(join(inbox,'good.zip.sha256'),sha(join(inbox,'good.zip'))+'  good.zip\n');
writeFileSync(join(inbox,'evil.zip.sha256'),sha(join(inbox,'evil.zip')));
writeFileSync(join(inbox,'badman.zip.sha256'),sha(join(inbox,'badman.zip')));
writeFileSync(join(inbox,'notzip.zip.sha256'),'0'.repeat(64));
const size=f=>statSync(join(inbox,f)).size;
const receipt={schemaVersion:1,packages:[
 {id:'P-missing',file:'missing.zip',bytes:10,sha256:null},
 {id:'P-size',file:'good.zip',bytes:size('good.zip')+1,sha256:null},
 {id:'P-nohash',file:'notzip.zip',bytes:size('notzip.zip'),sha256:null},
 {id:'P-hash',file:'good.zip',bytes:size('good.zip'),sha256:'f'.repeat(64)},
 {id:'P-good',file:'good.zip',bytes:size('good.zip'),sha256:null},
 {id:'P-evil',file:'evil.zip',bytes:size('evil.zip'),sha256:null},
 {id:'P-badman',file:'badman.zip',bytes:size('badman.zip'),sha256:null}]};
// notzip has a sidecar of zeros -> hash mismatch; make a copy without sidecar for the unconfirmed case
writeFileSync(join(inbox,'plain.bin'),'no hash anywhere');receipt.packages.push({id:'P-unconfirmed',file:'plain.bin',bytes:size('plain.bin'),sha256:null});
writeFileSync(join(dir,'receipt.json'),JSON.stringify(receipt));
execFileSync('node',[join(root,'TITAN/tools/intake-check.mjs'),'--inbox',inbox,'--receipt',join(dir,'receipt.json'),'--out',join(dir,'out.json')]);
const st=Object.fromEntries(JSON.parse(readFileSync(join(dir,'out.json'),'utf8')).packages.map(p=>[p.id,p]));
assert.equal(st['P-missing'].status,'BLOCKED_TRANSFER');
assert.equal(st['P-size'].status,'REJECTED_SIZE');
assert.equal(st['P-nohash'].status,'REJECTED_HASH');                // zero sidecar never opens the file
assert.equal(st['P-unconfirmed'].status,'RECEIVED_HASH_UNCONFIRMED'); // no hash -> not opened
assert.equal(st['P-hash'].status,'REJECTED_HASH');                  // receipt hash wins over sidecar
assert.equal(st['P-good'].status,'VERIFIED');assert.equal(st['P-good'].manifestPath,'MANIFEST.json');
assert.equal(st['P-evil'].status,'REJECTED_PATHS');
assert.equal(st['P-badman'].status,'REJECTED_MANIFEST');

// HOLD: the live contract unlocks nothing, and no shortcut can create a completion.
const routes=JSON.parse(readFileSync(join(root,'03_APPLICATION/content/routes.json'),'utf8'));
const contract=JSON.parse(readFileSync(join(root,'03_APPLICATION/content/journey-contract.json'),'utf8'));
assert.equal(contract.status,'NO_APPROVED_BINDINGS');assert.equal(contract.bindings.length,0);
const side=routes.sideJourneys.find(j=>j.id==='side');
const ids=side.stations.map(s=>s.id);
assert.equal(ids.length,24);assert.ok(!ids.includes('ml10_15'));assert.deepEqual(ids,ids.slice().sort());
assert.ok(side.stations.every(s=>s.puzzleId===null),'Atheran stations must stay unbound');
const fakeReceipts=ids.map((s,i)=>({kind:'station-completion',stationId:s,chapterId:'side',scope:'side',runtimeId:'pz_aring',runtimeVersion:'1',bindingRevision:'1',receiptId:'r'+i}));
const live=projectJourneys(routes,contract,fakeReceipts);
assert.ok(live.chapters.every(c=>c.completed===0&&c.journal.length===0),'HOLD broken: something completed');
assert.equal(live.excludedCount,24);
const bind=(over={})=>({...contract,bindings:[{stationId:'ml10_01',chapterId:'side',scope:'side',approval:'approved',runtimeId:'pz_aring',runtimeVersion:'1',bindingRevision:'1',...over}]});
assert.throws(()=>projectJourneys(routes,bind({approval:'pending'}),[]),/not approved/);
const hidden=routes.puzzles.find(p=>p.visibility!=='normal').id;
assert.throws(()=>projectJourneys(routes,bind({runtimeId:hidden}),[]),/not approved or invalid/);
assert.throws(()=>projectJourneys(routes,bind({chapterId:'c1'}),[]),/station context/);
// the app never loads a contract from anywhere but the shipped file, and the station page shows no unlocks
const app=readFileSync(join(root,'03_APPLICATION/app.js'),'utf8');
assert.ok(!/localStorage[^;]*journey-contract/.test(app),'contract must not come from storage');
console.log('PASS intake: 8 paths (missing, size, hash x2, unconfirmed, verified, unsafe paths, bad manifest); HOLD: 24 Atheran stations unbound, 24 forged receipts excluded, pending/hidden/foreign bindings refused');
