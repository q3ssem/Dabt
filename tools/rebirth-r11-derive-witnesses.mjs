// QA only. Derive legal solution routes using exact staged original puzzle rules.
// Writes only to a path supplied by the CI runner, never to the player catalog.
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),out=process.argv[3];
const load=(n,f)=>import(pathToFileURL(resolve(root,'04_PUZZLES/dragonwar1',n,f)).href);
const level=async n=>(await load(n,'definition.mjs')).default;
const tap=selector=>({selector,changes:true});
const action=(type,i)=>tap('[data-action="'+type+':'+i+'"]');
const check=tap('#check'),w={};
function assert(ok,msg){if(!ok)throw Error(msg)}
function* perms(a){if(!a.length){yield [];return}for(let i=0;i<a.length;i++)for(const p of perms(a.filter((_,j)=>i!==j)))yield [a[i],...p]}
const L12=await level('012'),E12=(await load('012','engine.js')).createEngine(L12);
const bits=E12.solutions()[0];assert(bits,'light solution missing');
let s=E12.initial(),r=[];
for(let i=0;i<bits.length;i++)if(s.bits[i]!==bits[i]){s=E12.apply(s,{type:'toggle',index:i}).state;r.push(tap('[data-index="'+i+'"]'))}
assert(E12.apply(s,{type:'check'}).state.success,'light invalid');w.pz_alight=r.concat(tap('[data-action="check"]'));
const L13=await level('013'),E13=(await load('013','engine.js')).createEngine(L13);
let pair=null;const p=[...perms(L13.ships.map((_,i)=>i))];
outer:for(const a of p)for(const b of p)if(E13.won({captains:a,fates:b})){pair=[a,b];break outer}
assert(pair,'archive solution missing');s=E13.initial();r=[];
for(const [j,field] of ['captains','fates'].entries())for(let i=0;i<pair[j].length;i++){const value=pair[j][i];s=E13.apply(s,{type:'assign',field,row:i,value}).state;r.push({...tap('select[data-field="'+field+'"][data-row="'+i+'"]'),value:String(value)})}
assert(E13.apply(s,{type:'check'}).state.success,'archive invalid');w.pz_aarch=r.concat(tap('[data-action="check"]'));
const L17=await level('017'),E17=(await load('017','engine.js')).makeGame(L17);
const diff=(a,b)=>a.flatMap((v,i)=>v!==b[i]?[i]:[]);
const truth=L17.rows.findIndex((a,i)=>L17.rows.every((b,j)=>i===j||diff(a,b).length===1));assert(truth>=0,'relic missing');
assert(E17.act({kind:'source',index:truth}),'source rejected');r=[action('source',truth)];
for(let i=0;i<L17.rows.length;i++)if(i!==truth){const j=diff(L17.rows[i],L17.rows[truth])[0];assert(E17.act({kind:'mark',row:i,column:j}),'mark rejected');r.push(tap('[data-action="mark:'+i+':'+j+'"]'))}
assert(E17.act({kind:'check'})&&E17.snapshot().won,'relic not solved');w.pz_arelic=r.concat(check);
const E18=(await load('018','engine.module.mjs')).default;s=E18.restore(null);r=[];
for(let i=0;i<E18.samples.length;i++){if(i){s.sample=i;r.push(tap('[data-sample="'+i+'"]'))}
const pos=Array.from({length:E18.last+1},(_,j)=>j).find(j=>E18.matching(i,j));assert(pos!==undefined,'ring missing');
while(s.positions[i]<pos){s.positions[i]++;r.push(tap('#later'))}
assert(E18.check(s),'ring check rejected');r.push(check)}
assert(E18.won(s),'ring not solved');w.pz_aring=r;
const L20=await level('020'),E20=await load('020','engine.js');
const target=Array.from({length:L20.size**2},(_,i)=>i).find(i=>!L20.pillars.some(([x,y])=>y*L20.size+x===i)&&L20.clues.every(c=>E20.shade(L20,c).includes(i)===c.shadow));assert(target!==undefined,'shade missing');
s=E20.create(L20);r=[];for(const [type,i] of [['hour',0],['hour',1],['hour',2],['pick',target]]){let v=E20.act(s,{type,args:[i]});assert(v.accepted,'shade rejected');s=v.state;r.push(action(type,i))}
assert(E20.act(s,{type:'check'}).state?.won,'shade invalid');w.pz_ashade=r.concat(check);
const L23=await level('023'),E23=await load('023','engine.js');
const missing=L23.catalog.findIndex(x=>L23.past.some(y=>E23.intervals(y)===E23.intervals(x))&&!L23.present.some(y=>E23.intervals(y)===E23.intervals(x)));assert(missing>=0,'whale missing');
s=E23.create(L23);r=[];for(const [type,i] of [['tab',1],['tab',2],['pick',missing]]){const a=E23.act(s,{type,args:[i]});assert(a.accepted,'whale rejected');s=a.state;r.push(action(type,i))}
assert(E23.act(s,{type:'check'}).state?.won,'whale invalid');w.pz_asong=r.concat(check);
const L25=await level('025'),E25=await load('025','engine.js');
let rule=null;outer2:for(const invert of [0,1])for(const reverse of [0,1])for(let transpose=-3;transpose<=3;transpose++)for(let rotate=0;rotate<L25.example.length;rotate++){const state={...E25.create(L25),invert,reverse,transpose,rotate};if(E25.act(state,{type:'check'}).state?.won){rule=state;break outer2}}
assert(rule,'valley rule missing');s=E25.create(L25);r=[];for(const [type,i,defaultValue] of [['invert',rule.invert,0],['reverse',rule.reverse,0],['transpose',rule.transpose+3,3],['rotate',rule.rotate,0]])if(i!==defaultValue){s=E25.act(s,{type,args:[i]}).state;r.push(action(type,i))}
assert(E25.act(s,{type:'check'}).state?.won,'valley invalid');w.pz_avsong=r.concat(check);
const L38=await level('038'),E38=await load('038','engine.js');
const valid=new Set(Array.from({length:L38.max-L38.min+1},(_,i)=>i+L38.min).filter(t=>E38.inspect(L38,t).valid));assert(valid.size,'clock missing');
const q=[[0,[]]],seen=new Set([0]);let clock=null;
for(let k=0;k<q.length;k++){const [t,path]=q[k];if(valid.has(t)){clock=path;break}for(let i=0;i<L38.cadences.length;i++){let v=Math.min(L38.max,t+L38.cadences[i]);if(!seen.has(v)){seen.add(v);q.push([v,[...path,i]])}}}
assert(clock?.length,'clock path missing');w.pz_peng=clock.map(i=>tap('[data-clock="'+i+'"]')).concat(check);
const L56=await level('056'),{Engine}=await load('056','engine.js');
const adj=new Map;L56.edges.forEach(([u,v],i)=>{for(const [a,b] of [[u,v],[v,u]]){if(!adj.has(a))adj.set(a,[]);adj.get(a).push([b,i])}});
const start=[...adj.keys()].find(i=>adj.get(i).length%2)||adj.keys().next().value;
const used=new Set,stack=[start],trail=[];
while(stack.length){const v=stack.at(-1),next=adj.get(v).find(([,i])=>!used.has(i));if(next){used.add(next[1]);stack.push(next[0])}else trail.push(stack.pop())}trail.reverse();
const stroke=new Engine(L56);for(const i of trail)assert(stroke.act({type:'node',i}).ok,'stroke rejected');assert(stroke.solved,'stroke not solved');w.pz_stroke=trail.map(i=>tap('[data-i="'+i+'"]'));
const L58=await level('058'),E58=await load('058','engine.js'),region=new Set(L58.region);
const placements=L58.pieces.map((p,i)=>{let list=[],seen=new Set;for(let t=0;t<8;t++){const sh=E58.shape(p,t),sig=JSON.stringify(sh);if(seen.has(sig))continue;seen.add(sig);for(let at=0;at<L58.n**2;at++){const x=at%L58.n,y=Math.floor(at/L58.n);const cells=sh.map(([dx,dy])=>x+dx+(y+dy)*L58.n);if(sh.every(([dx,dy])=>x+dx<L58.n&&y+dy<L58.n)&&cells.every(c=>region.has(c)))list.push({i,t,at,cells})}}return list});
function cover(remaining,open,path){if(!remaining.length)return open.size===0?path:null;let choices=null;for(const cell of open){const cand=remaining.flatMap(i=>placements[i].filter(p=>p.cells.includes(cell)&&p.cells.every(c=>open.has(c))));if(!cand.length)return null;if(!choices||cand.length<choices.length)choices=cand}for(const p of choices){const next=new Set(open);p.cells.forEach(c=>next.delete(c));const result=cover(remaining.filter(i=>i!==p.i),next,[...path,p]);if(result)return result}return null}
const solution=cover(L58.pieces.map((_,i)=>i),region,[]);assert(solution?.length===8,'tan missing');
const tan=E58.makeEngine(L58);r=[];
for(const {i,t,at} of solution){r.push({selector:'[data-piece="'+i+'"]',changes:false});if(t>=4){assert(tan.act({type:'flip',i}).ok,'flip rejected');r.push(tap('#flip'))}for(let k=0;k<t%4;k++){assert(tan.act({type:'rotate',i}).ok,'rotate rejected');r.push(tap('#rotate'))}
assert(tan.act({type:'place',i,at}).ok,'placement rejected');r.push({...tap('[data-cell="'+at+'"]'),boundary:true})}
assert(tan.solved(),'tan not solved');w.pz_tan=r;
assert(Object.keys(w).length===10,'incomplete routes');writeFileSync(out,JSON.stringify(w,null,2));console.log('QA routes validated',Object.entries(w).map(([id,a])=>[id,a.length]));
