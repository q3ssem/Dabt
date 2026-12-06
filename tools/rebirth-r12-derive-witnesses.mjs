// QA-only engine-derived solution witnesses. Never include this file in the runtime.
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),out=process.argv[3];
const load=(n,f)=>import(pathToFileURL(resolve(root,'04_PUZZLES/dragonwar1',n,f)).href);
const level=async n=>(await load(n,'definition.mjs')).default;
const tap=selector=>({selector,changes:true}),action=(type,...args)=>tap('[data-action="'+[type,...args].join(':')+'"]'),check=tap('#check'),w={};
function assert(ok,msg){if(!ok)throw Error(msg)}
function* perms(a){if(!a.length){yield [];return}for(let i=0;i<a.length;i++)for(const p of perms(a.filter((_,j)=>i!==j)))yield [a[i],...p]}
function accepted(E,s,a){const r=E.act(s,a);assert(r.accepted,'rejected '+JSON.stringify(a));return r.state}
const L14=await level('014'),E14=await load('014','engine.js');
for(let i=0;i<L14.names.length;i++){if(L14.observed[i])continue;const e=E14.makeGame(L14);e.act({kind:'select',index:i});e.act({kind:'check'});if(e.snapshot().won){w.pz_acity=[action('select',i),check];break}}
assert(w.pz_acity,'city missing');
const L15=await level('015'),E15=await load('015','engine.js');
for(const a of perms(L15.objects.map((_,i)=>i))){const e=E15.makeGame(L15),r=[];for(let i=0;i<a.length;i++){assert(e.act({kind:'ship',index:i})&&e.act({kind:'object',index:a[i]}),'cargo rejected');r.push(action('ship',i),action('object',a[i]))}e.act({kind:'check'});if(e.snapshot().won){w.pz_acur=r.concat(check);break}}
assert(w.pz_acur,'cargo missing');
const L16=await level('016'),E16=await load('016','engine.js');
const e16=E16.makeGame(L16),fields=[],r16=[];
for(let i=0;i<L16.listeners.length;i++){assert(e16.act({kind:'watch',index:i}),'watch rejected');fields.push(e16.snapshot().field);r16.push(action('watch',i))}
const source=Array.from({length:L16.size**2},(_,i)=>i).find(i=>!L16.rocks.includes(i)&&!L16.listeners.some(l=>l.cell===i)&&fields.every((f,j)=>f[i]===L16.listeners[j].delay));
assert(source!==undefined,'echo missing');e16.act({kind:'pick',index:source});e16.act({kind:'check'});assert(e16.snapshot().won,'echo invalid');w.pz_aecho=r16.concat(action('pick',source),check);
const L22=await level('022'),E22=await load('022','engine.js');let s=E22.create(L22),r=[];
while(s.stage==='observe'){s=accepted(E22,s,{type:'next'});r.push(action('next'))}
for(const [i,v] of E22.expected(L22).entries()){s=accepted(E22,s,{type:'answer',args:[i,v]});r.push(action('answer',i,v))}
assert(accepted(E22,s,{type:'check'}).won,'memory invalid');w.pz_asilent=r.concat(check);
const L24=await level('024'),E24=await load('024','engine.js');
const n=L24.size,base=L24.maxPower+1;let powers=null;
for(let k=0;k<base**(n-1);k++){let m=k,rows=Array(n).fill(0);for(let i=0;i<n;i++)if(i!==L24.fixedRow){rows[i]=m%base;m=Math.floor(m/base)}
const cols=Array.from({length:n},(_,c)=>Array.from({length:base},(_,v)=>v).find(v=>rows.every((rv,i)=>{let j=i*n+c;return L24.types[j]==='gold'?rv+v>=L24.depths[j]:rv+v<L24.depths[j]})));
if(cols.every(v=>v!==undefined)){powers={rows,cols};break}}
assert(powers,'wind missing');s=E24.create(L24);r=[];
for(const [kind,arr] of [['row',powers.rows],['col',powers.cols]])for(let i=0;i<arr.length;i++)for(let j=0;j<arr[i];j++){s=accepted(E24,s,{type:kind,args:[i]});r.push(action(kind,i))}
assert(accepted(E24,s,{type:'check'}).won,'wind invalid');w.pz_aswarm=r.concat(check);
const L26=await level('026'),E26=await load('026','engine.js'),N=L26.size;
const patterns=[];for(let mask=0;mask<2**N;mask++){const a=Array.from({length:N},(_,i)=>(mask>>i)&1);if(a.reduce((x,y)=>x+y,0)===N/2&&!a.some((v,i)=>i>=2&&a[i-1]===v&&a[i-2]===v))patterns.push(a)}
function binary(rows){if(rows.length===N)return rows.flat();const i=rows.length;for(const a of patterns){if(a.some((v,j)=>L26.givens[i*N+j]>=0&&L26.givens[i*N+j]!==v))continue;const next=[...rows,a];if(a.some((v,j)=>next.filter(row=>row[j]===v).length>N/2||(i>=2&&rows[i-1][j]===v&&rows[i-2][j]===v)))continue;const b=binary(next);if(b)return b}return null}
const grid=binary([]);assert(grid,'binary missing');s=E26.create(L26);r=[];
for(let i=0;i<grid.length;i++)if(L26.givens[i]<0)for(let j=0;j<=grid[i];j++){s=accepted(E26,s,{type:'cell',args:[i]});r.push(action('cell',i))}
assert(accepted(E26,s,{type:'check'}).won,'binary invalid');w.pz_binary=r.concat(check);
const L27=await level('027'),E27=await load('027','engine.js');let doors=null;
outer:for(let d=1;d<=L27.doors;d++)for(let i=0;i<3;i++){const truth=[0,1,2].map(j=>i===j);if(L27.rules.every((q,j)=>E27.evaluate(q,d,truth)===truth[j])){doors={d,truth};break outer}}
assert(doors,'doors missing');s=E27.create(L27);r=[action('door',doors.d)];s=accepted(E27,s,{type:'door',args:[doors.d]});
for(let i=0;i<3;i++)for(let j=0;j<(doors.truth[i]?1:2);j++){s=accepted(E27,s,{type:'orient',args:[i]});r.push(action('orient',i))}
assert(accepted(E27,s,{type:'check'}).won,'doors invalid');w.pz_door=r.concat(check);
const L29=await level('029'),E29=(await load('029','engine.js')).createEngine(L29),P=[...perms([0,1,2,3])];let logic=null;
outer2:for(const a of P)for(const b of P)for(const c of P){const cells=a.flatMap((x,i)=>[x,b[i],c[i]]);if(E29.win({cells})){logic=cells;break outer2}}
assert(logic,'grid missing');s=E29.start();r=[];for(let i=0;i<logic.length;i++)for(let j=0;j<=logic[i];j++){const x=E29.step(s,{type:'cycle',i});assert(x.ok,'grid move rejected');s=x.state;r.push(tap('[data-i="'+i+'"]'))}assert(E29.win(s),'grid invalid');w.pz_grid=r;
const L31=await level('031'),E31=(await load('031','engine.js')).createEngine(L31);
const cells=Array.from({length:L31.n**2},(_,i)=>i).filter(i=>!L31.blocks.includes(i)),bits=a=>a.reduce((m,i)=>m|(1n<<BigInt(cells.indexOf(i))),0n);
const initial=E31.start(),target=bits(initial.on),cols=cells.map(i=>target^bits(E31.step(initial,{type:'toggle',i}).state.on));
const basis=new Map;
for(let i=0;i<cols.length;i++){let v=cols[i],mask=1n<<BigInt(i);for(let k=cells.length-1;k>=0;k--){if(!(v&(1n<<BigInt(k))))continue;if(basis.has(k)){const [a,b]=basis.get(k);v^=a;mask^=b}else{basis.set(k,[v,mask]);break}}}
let remaining=target,mask=0n;for(let k=cells.length-1;k>=0;k--)if(remaining&(1n<<BigInt(k))){assert(basis.has(k),'lights unsolvable');const [a,b]=basis.get(k);remaining^=a;mask^=b}assert(remaining===0n,'lights elimination failure');
s=initial;r=[];for(let i=0;i<cells.length;i++)if(mask&(1n<<BigInt(i))){const x=E31.step(s,{type:'toggle',i:cells[i]});assert(x.ok,'lights rejected');s=x.state;r.push(tap('[data-i="'+cells[i]+'"]'));if(E31.win(s))break}assert(E31.win(s),'lights invalid');w.pz_lights=r;
const L32=await level('032'),E32=await load('032','engine.js');let code=null;
function search(a){if(a.length===L32.digits)return E32.solved({code:a,checked:true},L32)?a:null;for(let i=0;i<=9;i++)if(!a.includes(i)){let v=search([...a,i]);if(v)return v}return null}
code=search([]);assert(code,'lock missing');s=E32.initial();r=[];for(const value of code){s=E32.step(s,{type:'digit',value},L32);assert(s,'lock rejected');r.push(tap('[data-test="digit'+value+'"]'))}assert(E32.solved(E32.step(s,{type:'check'},L32),L32),'lock invalid');w.pz_lock=r.concat(tap('[data-test="check"]'));
assert(Object.keys(w).length===10,'incomplete paths');
writeFileSync(out,JSON.stringify(w,null,2));console.log('QA routes validated',Object.entries(w).map(([id,a])=>[id,a.length]));
