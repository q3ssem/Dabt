// TITAN R04.26–R04.35 Node tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHintLadder} from '../02_CORE/hints.js';
import {createTutorials,createLocalStats,createResume,resumeDecision} from '../02_CORE/player-experience.js';
import {generateLevels,lightsOut,mulberry32,toggle} from '../02_CORE/level-generator.js';
import {exportBackup,inspectBackup,restoreBackup} from '../02_CORE/backup.js';
import {runSelfCheck,createRepairer} from '../02_CORE/self-check.js';
import {adaptDriver,assertHistoricalIds} from '../02_CORE/legacy-adapter.js';
import {fitBoard} from '../02_CORE/viewport.js';
import {Progress} from '../02_CORE/progress.js';
import {readFileSync} from 'node:fs';

function mem(){const m=new Map();return {m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}}
const clock=()=>{let t=0;const f=()=>t;f.add=ms=>t+=ms;return f};

test('R04.26 hints are graduated, state-bound, budgeted and never reveal the answer',()=>{
 const now=clock();const engine={hintFor:(s,tier)=>({text:tier==='general'?'ابدأ من الزاوية':tier==='directed'?'انظر إلى الصف الأول':`الخانة ${s.focus} تؤثر على جيرانها`,forState:s.sig,focus:s.focus})};
 const h=createHintLadder({engine,maxHints:3,cooldownMs:1000,secrets:()=>['739'],now});
 assert.equal(h.request({sig:'a',focus:2},{signature:'a'}).tier,'general');assert.equal(h.request({sig:'a'}).status,'cooldown');now.add(1000);
 assert.equal(h.request({sig:'b',focus:2},{signature:'b'}).tier,'directed');now.add(1000);
 assert.equal(h.request({sig:'c',focus:5},{signature:'zzz'}).status,'stale');
 assert.match(h.request({sig:'c',focus:5},{signature:'c'}).text,/الخانة 5/);now.add(1000);assert.equal(h.request({sig:'d'}).status,'exhausted');
 const leaky=createHintLadder({engine:{hintFor:()=>({text:'الرمز هو 739'})},secrets:()=>['739'],now:clock()});assert.equal(leaky.request({}).status,'rejected');
});
test('R04.27 tutorials are skippable, replayable and can never record an achievement',()=>{
 const s=mem(),t=createTutorials({storage:s});assert.equal(t.shouldShow('drag'),true);t.skip('drag');assert.equal(t.shouldShow('drag'),false);t.replay('drag');assert.equal(t.shouldShow('drag'),true);
 assert.equal(t.progressFacade.record('pz_lock',{isSolved:()=>true}),false);assert.deepEqual(new Progress(s).list(),[]);assert.match(t.saveKey('drag'),/^mindlab6:tutorial-session:/);
});
test('R04.28 local stats follow the documented play-time definition and stay on the device',()=>{
 const now=clock(),s=mem(),st=createLocalStats({storage:s,now,idleCapMs:60000});
 st.start('pz_lock');now.add(10000);st.input();now.add(120000);st.visibility(false);now.add(500000);st.visibility(true);now.add(5000);st.hint();st.complete({moves:12});st.stop();
 const it=st.item('pz_lock');assert.equal(it.playMs,10000+60000+5000);assert.equal(it.hints,1);assert.equal(it.completions,1);assert.deepEqual(it.best,{moves:12,ms:null});
 assert.equal(st.summary().completed,1);assert([...s.m.keys()].every(k=>k.startsWith('mindlab6:')));
 assert(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(readFileSync(new URL('../02_CORE/player-experience.js',import.meta.url),'utf8')));
});
test('R04.29 resume, recents and favourites; interrupted timed rounds give no advantage',()=>{
 const r=createResume({storage:mem(),maxRecent:3});for(const id of ['pz_a','pz_b','pz_c','pz_d','pz_b'])r.opened('library',id);
 assert.deepEqual(r.recent(),['pz_b','pz_d','pz_c']);assert.equal(r.last().id,'pz_b');assert.equal(r.toggleFavorite('pz_a'),true);assert.deepEqual(r.favorites(),['pz_a']);
 assert.deepEqual(resumeDecision('restart-round',{hiddenDuringPhase:'exposure',timedPhases:['exposure','response']}),{action:'void-round',scoreCounted:false,sessionKept:true});
 assert.equal(resumeDecision('restart-round',{hiddenDuringPhase:'feedback',timedPhases:['exposure']}).action,'restore');assert.equal(resumeDecision('restore').action,'restore');assert.throws(()=>resumeDecision('magic'));
});
test('R04.30 seeded generator is reproducible, solvable, unique when asked, banded and free-play only',()=>{
 const a=generateLevels(lightsOut,{seed:'titan-1',count:8,params:{n:3,presses:5},minMoves:3,unique:true});
 const b=generateLevels(lightsOut,{seed:'titan-1',count:8,params:{n:3,presses:5},minMoves:3,unique:true});
 assert.equal(a.complete,true);assert.deepEqual(a.levels.map(l=>l.key),b.levels.map(l=>l.key));assert.equal(new Set(a.levels.map(l=>l.key)).size,8);
 for(const {level,minMoves} of a.levels){const s=lightsOut.solve(level);assert(minMoves>=3);const board=level.board.slice();for(const i of s.presses)toggle(board,level.n,i);assert(board.every(x=>x===0),'verified solution clears the board')}
 const five=generateLevels(lightsOut,{seed:7,count:3,params:{n:5,presses:6},unique:true});assert(five.rejected.ambiguous>0||five.levels.every(l=>lightsOut.solve(l.level).count===1));
 assert.equal(lightsOut.solve({n:2,board:[1,0,0,0]}).count,1);assert.throws(()=>generateLevels(lightsOut,{seed:1,mode:'story'}));
 assert.notEqual(mulberry32(1)(),mulberry32(2)());
});
test('R04.32 backup: checksummed export, preview, selective restore that protects current data',()=>{
 const s=mem();s.setItem('mindlab6:progress','["pz_a"]');s.setItem('miran:v2','{"legacy":1}');s.setItem('other-app','x');
 const file=exportBackup({storage:s});const x=JSON.parse(file);assert.equal(x.count,2);
 const t=mem();t.setItem('mindlab6:progress','["pz_b"]');const p=inspectBackup(file,{storage:t});assert.deepEqual(p.preview.map(e=>e.status).sort(),['different','new']);
 const r=restoreBackup(file,{storage:t,keys:['mindlab6:progress'],now:()=>1});assert.equal(r.status,'restored');assert.equal(t.getItem('mindlab6:progress'),'["pz_a"]');assert.equal(t.getItem('miran:v2'),null);assert.equal(JSON.parse(t.getItem(r.backupKey))[0][1],'["pz_b"]');
 for(const bad of ['<script>alert(1)</script>',file.replace('pz_a','pz_z'),JSON.stringify({...x,entries:[['evil-key','1']],count:1}),JSON.stringify({...x,schemaVersion:9}),'function(){}'])assert.equal(inspectBackup(bad,{storage:t}).ok,false);
});
test('R04.33 self-check finds unreadable saves and repairs only by reversible quarantine',async()=>{
 const s=mem();s.setItem('mindlab6:progress','["ok"]');s.setItem('mindlab6:broken','{oops');
 const r=await runSelfCheck({storage:s});assert.equal(r.status,'attention');assert.equal(r.repairs.length,1);
 const fix=createRepairer({storage:s,now:()=>5}),a=await fix.apply(r.repairs[0]);assert.equal(a.status,'applied');assert.equal(s.getItem('mindlab6:broken'),'{oops');assert.equal(s.getItem(a.quarantine),'{oops');
 assert.equal(fix.undo(0).status,'undone');assert.equal(s.getItem(a.quarantine),null);assert.equal((await fix.apply({kind:'reset-progress'})).status,'refused');
});
test('R04.34 legacy drivers adapt; historical ids cannot be renamed or reassigned',()=>{
 const v1={mount(){},dispose(){},dispatch(){},isSolved(){return false},serialize(){return {n:1}},restore(){},validateState(){return true}};
 const a=adaptDriver(v1);assert.equal(a.ok,true);assert.deepEqual(a.driver.snapshot(),{n:1});assert.equal(a.driver.describe().adapted,true);assert.equal(a.saving,true);
 assert.equal(adaptDriver({mount(){}}).ok,false);assert.equal(adaptDriver(v1,{apiVersion:9}).ok,false);
 assert.equal(assertHistoricalIds({pz_a:'001',pz_b:'002'},{pz_a:'001',pz_b:'002',pz_c:'003'}).ok,true);
 assert.deepEqual(assertHistoricalIds({pz_a:'001'},{pz_a:'002'}).problems,['reassigned pz_a']);assert.equal(assertHistoricalIds({pz_a:'001',pz_b:'002'},{pz_b:'002'}).ok,false);
});
test('R04.35 boards shrink to fit but never below the touch minimum; scroll instead',()=>{
 assert.deepEqual(fitBoard({boardWidth:430,boardHeight:430,cell:60,availWidth:390,availHeight:600}),{scale:0.907,cell:54.4,scroll:false});
 const tight=fitBoard({boardWidth:600,boardHeight:600,cell:50,availWidth:320,availHeight:500});assert.equal(tight.cell,44);assert.equal(tight.scroll,true);assert.deepEqual(tight.scrollAxis,['x','y']);
});
