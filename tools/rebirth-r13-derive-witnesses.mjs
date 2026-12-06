// QA only: derive real solutions from the exact staged engines, never ship witnesses.
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),out=process.argv[3];
const load=(n,f)=>import(pathToFileURL(resolve(root,'04_PUZZLES/dragonwar1',n,f)).href);
const level=async n=>(await load(n,'definition.mjs')).default;
const tap=selector=>({selector,changes:true});
const ui=selector=>({selector,changes:false});
const boundary=op=>({...op,boundary:true});
const action=(type,v)=>tap('[data-action="'+type+'"][data-value="'+v+'"]');
const w={};function assert(ok,msg){if(!ok)throw Error(msg)}
function* perms(a,k=a.length){if(!k){yield [];return}for(let i=0;i<a.length;i++)for(const p of perms(a.filter((_,j)=>i!==j),k-1))yield [a[i],...p]}
const L33=await level('033'),E33=await load('033','engine.js'),key=p=>p.join(','),open=new Set(L33.open.map(key)),anchor=key(L33.anchor);
const placements=L33.pieces.map((p,i)=>{let r=[];for(let t=0;t<4;t++)for(let y=0;y<L33.size;y++)for(let x=0;x<L33.size;x++){let q={x,y,r:t},cells=E33.cells(L33,i,q).map(key);if(cells.every(k=>open.has(k))&&(i===0?cells.includes(anchor):!cells.includes(anchor)))r.push({i,q,cells})}return r});
function cover(rem,free,path){if(!rem.length)return free.size===0?path:null;let options=null;for(const k of free){const opts=rem.flatMap(i=>placements[i].filter(q=>q.cells.includes(k)&&q.cells.every(c=>free.has(c))));if(!opts.length)return null;if(!options||opts.length<options.length)options=opts}for(const p of options){const next=new Set(free);p.cells.forEach(c=>next.delete(c));const s=cover(rem.filter(i=>i!==p.i),next,[...path,p]);if(s)return s}return null}
const armour=cover(L33.pieces.map((_,i)=>i),open,[]);assert(armour,'armour unsolved');let s=E33.initial(L33),r=[];
for(const {i,q} of armour){s=E33.step(s,{type:'select',i},L33);r.push(tap('[data-test="piece'+i+'"]'));for(let j=0;j<q.r;j++){s=E33.step(s,{type:'rotate'},L33);r.push(tap('[data-test="rotate"]'))}s=E33.step(s,{type:'place',x:q.x,y:q.y},L33);assert(s&&!s.error,'armour placement rejected');r.push(boundary(tap('[data-test="cell-'+q.x+'-'+q.y+'"]')))}
assert(E33.solved(s,L33),'armour invalid');w.pz_parm=r;
const L34=await level('034'),E34=await load('034','engine.js');let boss=null;
outer:for(let door=1;door<=5;door++)for(const time of L34.times)for(let k=0;k<2**L34.statements.length;k++){const truth=L34.statements.map((_,i)=>Boolean(k&(1<<i)));if(E34.solved({door,time,truth,checked:true},L34)){boss={door,time,truth};break outer}}
assert(boss,'gate unsolved');s=E34.initial(L34);r=[];
for(const [a,sel] of [[{type:'door',value:boss.door},'door'+boss.door],...boss.truth.map((value,i)=>[{type:'truth',i,value},(value?'true':'false')+i]),[{type:'time',value:boss.time},'time'+boss.time],[{type:'check'},'submit']]){s=E34.step(s,a,L34);assert(s,'gate rejected');r.push(boundary(tap('[data-test="'+sel+'"]')))}assert(E34.solved(s,L34),'gate invalid');w.pz_pboss1=r;
const E35=await load('035','engine.js'),L35=E35.LEVEL;let turns=null;
outer2:for(let a=0;a<12;a++)for(let b=0;b<12;b++)for(let c=0;c<12;c++)if(L35.start.every((h,i)=>E35.mod(h+a*L35.gears[0][i]+b*L35.gears[1][i]+c*L35.gears[2][i])===0)){turns=[a,b,c];break outer2}
assert(turns,'clock unsolved');const clock=E35.createEngine();r=[];
for(const [gear,n] of turns.entries())for(let i=0;i<n;i++){assert(clock.dispatch({type:'turn',gear,dir:1}),'clock rejected');r.push(boundary(tap('[data-gear="'+gear+'"]')))}
assert(clock.dispatch({type:'bell'})&&clock.snapshot().won,'clock invalid');w.pz_pclock=r.concat(tap('#bell'));
const L36=await level('036'),E36=await load('036','engine.js'),crypt=E36.solve(L36)[0];assert(crypt,'crypt unsolved');const e36=E36.createEngine(L36);r=[];
for(let i=0;i<crypt.length;i++)for(let j=0;j<crypt[i].length;j++){const op=tap('[data-action="cell"][data-r="'+i+'"][data-c="'+j+'"]');assert(e36.dispatch({type:'cell',r:i,c:j,value:1}),'crypt rejected');r.push(boundary(op));if(!crypt[i][j]){assert(e36.dispatch({type:'cell',r:i,c:j,value:0}),'crypt zero rejected');r.push(boundary(op))}}
assert(e36.dispatch({type:'check'})&&e36.snapshot().won,'crypt invalid');w.pz_pcrypt=r.concat(tap('[data-action="check"]'));
const L37=await level('037'),E37=await load('037','engine.js'),e37=E37.createEngine(L37);r=[];
for(let i=0;i<L37.rows.length;i++){const answer=E37.solveRow(L37.rows[i])[0];assert(answer,'dragon unsolved');const [bad,correct,next]=answer;r.push(ui('[data-action="row"][data-value="'+i+'"]'));assert(e37.dispatch({type:'bad',row:i,value:bad}),'dragon bad rejected');r.push(action('bad',bad));if(bad!==-1){assert(e37.dispatch({type:'correct',row:i,value:correct}),'dragon correct rejected');r.push(action('rune',correct));r.push(ui('[data-action="slot"][data-value="next"]'))}assert(e37.dispatch({type:'next',row:i,value:next}),'dragon next rejected');r.push(boundary(action('rune',next)))}
assert(e37.dispatch({type:'check'})&&e37.snapshot().won,'dragon invalid');w.pz_pdragon=r.concat(tap('[data-action="check"]'));
const L39=await level('039'),E39=await load('039','engine.js');let gates=null;
for(let k=0;k<2**L39.groups.flat().length;k++){let v=L39.groups.flat().map((_,i)=>Boolean(k&(1<<i)));if(E39.inspect(L39,v).valid){gates=v;break}}assert(gates,'garden unsolved');const e39=E39.createEngine(L39);r=[];
for(let i=0;i<gates.length;i++)if(gates[i]){assert(e39.dispatch({type:'toggle',index:i}),'garden rejected');r.push(boundary(tap('[data-gate="'+i+'"]')))}
assert(e39.dispatch({type:'check'})&&e39.snapshot().solved,'garden invalid');w.pz_pgarden=r.concat(tap('#check'));
const L40=await level('040'),E40=await load('040','engine.js');let hall=null;
outer3:for(let a=0;a<10;a++)for(let b=0;b<10;b++)for(let c=0;c<10;c++){const d=10-a,e=10-b,f=10-c,g=3;const v=[a,b,c,d,e,f,g];if(E40.inspect(L40,v).valid){hall=v;break outer3}}
assert(hall,'hall unsolved');const e40=E40.createEngine(L40);r=[];
for(let i=0;i<hall.length;i++)for(let v=0;v<=hall[i];v++){assert(e40.dispatch({type:'dial',index:i,value:v}),'hall rejected');r.push(boundary(tap('[data-dial="'+i+'"]')))}
assert(e40.dispatch({type:'check'})&&e40.snapshot().solved,'hall invalid');w.pz_phall=r.concat(tap('#check'));
const L41=await level('041'),E41=(await load('041','engine.js')).createEngine(L41);let balance=null;
for(const p of perms(L41.slots.filter(p=>!L41.clues.some(c=>c.type==='empty'&&c.p===p)),L41.weights.length))if(E41.evaluate(p).solved){balance=p;break}
assert(balance,'balance unsolved');r=[];for(let i=0;i<balance.length;i++){if(E41.snapshot().placement[i]===balance[i])continue;r.push(ui('[data-piece="'+i+'"]'));assert(E41.dispatch({type:'place',i,p:balance[i]}),'balance rejected');r.push(boundary(tap('[data-slot="'+balance[i]+'"]')))}assert(E41.snapshot().solved,'balance invalid');w.pz_pheart=r;
const L43=await level('043'),E43=(await load('043','engine.js')).createEngine(L43);let testimony=null;
outer4:for(const order of perms(L43.events.map((_,i)=>i)))for(let liar=0;liar<L43.witnesses.length;liar++)if(E43.evaluate(order,liar).solved){testimony={order,liar};break outer4}
assert(testimony,'jail unsolved');r=[];r.push(ui('[data-witness="'+testimony.liar+'"]'));assert(E43.dispatch({type:'accuse',i:testimony.liar}),'jail accuse rejected');r.push(boundary(tap('[data-accuse="'+testimony.liar+'"]')));
for(let p=0;p<testimony.order.length;p++){const i=testimony.order[p];r.push(ui('[data-piece="'+i+'"]'));assert(E43.dispatch({type:'place',i,p}),'jail rejected');r.push(boundary(tap('[data-slot="'+p+'"]')))}assert(E43.snapshot().solved,'jail invalid');w.pz_pjail=r;
const L44=await level('044'),E44=await load('044','engine.js'),last=E44.solve(L44)[0],e44=E44.create(L44);assert(last&&L44.kind==='testimony','last unsolved');r=[];
for(let i=0;i<last.order.length;i++){const current=e44.snapshot().order;if(current[i]===last.order[i])continue;const j=current.indexOf(last.order[i]);r.push(ui('[data-swap="'+i+'"]'));assert(e44.dispatch({type:'swap',a:i,b:j}),'last swap rejected');r.push(boundary(tap('[data-swap="'+j+'"]')))}assert(e44.dispatch({type:'liar',i:last.liar})&&e44.isSolved(),'last invalid');w.pz_plast=r.concat(tap('[data-liar="'+last.liar+'"]'));
assert(Object.keys(w).length===10,'incomplete routes');writeFileSync(out,JSON.stringify(w,null,2));console.log('QA routes derived',Object.entries(w).map(([id,ops])=>[id,ops.length]));
