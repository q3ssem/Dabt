// TITAN R04.36–R04.43 Node tests (browser trials: titan_trials_qa.py, titan_studio_qa.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {defineEngine} from '../12_SDK/engine/define-engine.js';
import {grid,toggle,rotateMask,swap,move,isSorted,flow,path,revealPair,place,timer,machine} from '../12_SDK/mechanics/index.js';
import {createEnginePackage,verifyEnginePackage} from '../12_SDK/factory/factory.mjs';
import {imageInfo,auditAssets,compareAssetSets} from '../12_SDK/assets/asset-studio.mjs';
import {createWorld,LOCKED_HEROINES} from '../12_SDK/story/world.js';
import {createStory,simulateDialogue} from '../12_SDK/story/story-sdk.js';
import {runPipeline} from '../11_MAINTENANCE/pipeline.mjs';
import {buildRelease} from '../11_MAINTENANCE/build-release.mjs';

test('R04.36 defineEngine enforces the rules contract and produces a Host driver',()=>{
 assert.throws(()=>defineEngine({id:'bad',rules:{},view:{render(){}}}));
 const e=defineEngine({id:'pz_counter',rules:{initial:()=>({n:0}),apply:(s,a)=>a.type==='inc'?{state:{n:s.n+1}}:{state:s,error:'x'},solved:s=>s.n===2,validate:s=>Number.isInteger(s?.n)&&s.n>=0},view:{render(){}}});
 const d=e.createDriver({target:{},scope:{add(){}},signal:new AbortController().signal,services:{dispatch(){}},level:{}});
 for(const k of ['mount','dispose','snapshot','dispatch','isSolved','serialize','restore','validateState','describe'])assert.equal(typeof d[k],'function',k);
 assert.equal(d.dispatch({type:'nope'}).ok,false);d.dispatch({type:'inc'});d.dispatch({type:'inc'});assert.equal(d.isSolved(),true);
 assert.equal(d.validateState({schema:1,state:{n:-1}}),false);assert.equal(d.restore({schema:1,state:{n:1}}),true);assert.equal(d.isSolved(),false);
});
test('R04.37 mechanics library: grid, toggle, rotation, ordering, flow, path, memory, slots, timer, state machine',()=>{
 assert.deepEqual(grid.neighbors(4,3,3).sort(),[1,3,5,7]);assert.deepEqual(toggle([0,1],[0,1]),[1,0]);assert.equal(rotateMask(0b0001),0b0010);assert.equal(rotateMask(0b1000),0b0001);
 assert.deepEqual(swap([1,2,3],0,2),[3,2,1]);assert.deepEqual(move([1,2,3],0,2),[2,3,1]);assert.equal(isSorted([1,2,2,5]),true);
 // 1x3 pipe: right-open, left+right, left-open
 assert.deepEqual([...flow([0b0010,0b1010,0b1000],3,1,[0])].sort(),[0,1,2]);assert.deepEqual([...flow([0b0010,0b0001,0b1000],3,1,[0])],[0]);
 assert.deepEqual(path([1,1,1,0,0,1,1,1,1],3,3,0,8),[0,1,2,5,8]);assert.equal(path([1,0,0,0],2,2,0,3),null);
 let m={cards:['a','b','a','b'],open:[],matched:[false,false,false,false]};m=revealPair(m,0).state;m=revealPair(m,2).state;assert.deepEqual(m.matched,[true,false,true,false]);
 const p=place({slots:{s1:null,s2:'x'},tray:['y']},'y','s2').state;assert.deepEqual(p,{slots:{s1:null,s2:'y'},tray:['x']});
 let t=timer.start(1000,0);t=timer.pause(t,400);assert.equal(timer.remaining(t,5000),600);t=timer.resume(t,5000);assert.equal(timer.remaining(t,5300),300);
 const fsm=machine({idle:{start:'play'},play:{win:'done'}});assert.equal(fsm('idle','start').state,'play');assert.ok(fsm('idle','win').error);
});
test('R04.38 factory makes a verified package and detects tampering, duplicates and impossible levels',async()=>{
 const dir=join(mkdtempSync(join(tmpdir(),'titan-fac-')),'pkg');
 const {manifest}=await createEnginePackage({id:'pz_sdk_test',template:'toggle-grid',outDir:dir,seed:'unit',storyParams:{params:{n:3,presses:6},minMoves:4},freeParams:{params:{n:3,presses:3},minMoves:1},freeCount:3});
 assert.equal((await verifyEnginePackage({dir,manifest,template:'toggle-grid'})).pass,true);
 assert.equal(manifest.levels.filter(l=>l.mode==='story').length,1);assert.equal(manifest.levels[0].difficulty,8);
 writeFileSync(join(dir,'levels/free_2.json'),readFileSync(join(dir,'levels/free_1.json')));
 const r=await verifyEnginePackage({dir,manifest,template:'toggle-grid'});assert.equal(r.pass,false);assert(r.problems.some(p=>p.includes('file changed: levels/free_2.json')));assert(r.problems.some(p=>p.startsWith('duplicate level')));
 await assert.rejects(createEnginePackage({id:'pz_sdk_test',template:'toggle-grid',outDir:dir,seed:'x',storyParams:{},freeParams:{}}),/never overwritten/);
 await assert.rejects(createEnginePackage({id:'pz_sdk_test',template:'invented-mechanic',outDir:dir+'2',seed:'x'}),/unknown template/);
});
test('R04.39 asset studio reads real headers and enforces needs, budgets, transparency and final-art status',()=>{
 const dir=mkdtempSync(join(tmpdir(),'titan-assets-'));
 const png=Buffer.from('89504e470d0a1a0a0000000d49484452000000400000002008060000005d3a1f2c','hex');writeFileSync(join(dir,'hero.png'),png);
 writeFileSync(join(dir,'map.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="430" height="600"></svg>');writeFileSync(join(dir,'stray.png'),png);
 assert.deepEqual(imageInfo(png),{format:'png',width:64,height:32,alpha:true});
 const r=auditAssets(dir,{assets:[{path:'hero.png',role:'leader',minWidth:128,alpha:true,final:true},{path:'map.svg',role:'map',final:true},{path:'gone.png',role:'x'}],provenance:{'hero.png':{source:'hand-drawn',final:true},'map.svg':{source:'programmatic-svg'}}});
 assert.equal(r.pass,false);assert.deepEqual(r.problems.map(p=>p.issue).sort(),['final hand-drawn art required; current asset is programmatic-svg','missing','too small 64x32'].sort());assert.deepEqual(r.undeclared,['stray.png']);
 assert.deepEqual(compareAssetSets([{path:'a',sha256:'1'}],[{path:'a',sha256:'2',width:1,height:1,bytes:1},{path:'b',sha256:'3'}]).added,['b']);
});
test('R04.40/41 Story SDK + world: locked heroines, continuity, secrets, dialogue simulation',()=>{
 const world=createWorld({engines:['pz_x']}).addPlace({id:'dock',name:'رصيف'}).addEvent({id:'e1',order:1,title:'a',characters:['rawaa'],place:'dock'}).addEvent({id:'e2',order:2,title:'secret',characters:['ward'],secret:true,revealAfter:'s2'});
 assert.equal(world.amendCharacter('rawaa',{name:'غيرها'}).status,'refused');assert.throws(()=>world.addCharacter({id:'noha',name:'x'}));assert.equal(LOCKED_HEROINES.length,3);
 assert.deepEqual(world.visibleEvents([]).map(e=>e.id),['e1']);assert.deepEqual(world.visibleEvents(['s2']).map(e=>e.id),['e1','e2']);
 const g={id:'d1',start:'a',nodes:[{id:'a',speaker:'noha',text:'x',choices:[{text:'1',next:'b'},{text:'2',next:'c'}]},{id:'b',speaker:'ward',text:'y',end:'good'},{id:'c',speaker:'narrator',text:'z'},{id:'orphan',speaker:'rawaa',text:'w',end:'lost'}]};
 assert.deepEqual(simulateDialogue(g),{reachable:3,unreachable:['orphan'],endings:['good'],deadEnds:['c']});
 const built=createStory({id:'demo',title:'t',world}).chapter('c1').station('s1',{engine:'pz_x',lead:'noha',dialogue:'d1'}).station('s2',{engine:'pz_x',lead:'ward',after:['s1']}).dialogue(g).build();
 assert.equal(built.journey.status,'DRAFT');assert.equal(built.stations,2);
 assert.throws(()=>createStory({id:'demo2',world}).chapter('c1').station('s1',{engine:'pz_x',lead:'stranger'}).build({status:'APPROVED'}));
 assert.throws(()=>createStory({id:'demo3',world}).chapter('c1').station('s1',{engine:'pz_x',dialogue:'missing'}).build());
});
test('R04.43 pipeline runs all eleven stages and produces a candidate that is not approved',async()=>{
 const root=mkdtempSync(join(tmpdir(),'titan-pipe-'));const r=await runPipeline({outRoot:root,run:'unit',seed:'unit-seed'});
 assert.equal(r.stages.length,11);assert(r.stages.every(s=>s.pass));assert.equal(r.approval.status,'READY_FOR_OWNER_REVIEW');assert.equal(r.approval.approved,false);
 assert.equal(r.stages.find(s=>s.stage==='10-review').detail.activationRefusedWithoutApproval,true);
});
test('R04.42 studio and SDK are excluded from the production release build',()=>{
 const out=join(mkdtempSync(join(tmpdir(),'titan-rel2-')),'release');const r=buildRelease({sourceRoot:new URL('..',import.meta.url).pathname,outDir:out});
 assert.equal(r.status,'PASS');assert(!r.inventory.some(f=>/^(12_STUDIO|12_SDK|09_QA|01_HANDOFF|11_MAINTENANCE|qa-)/.test(f.path)));
});
