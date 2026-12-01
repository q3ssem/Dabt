const assert=require('node:assert/strict'),B=require('../shared/personal-bank.js'),D=require('../shared/core.js');
const memory=new Map(),b=B.create({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)},D,B.localLimit);
b.name('QA');b.put({id:B.uid(),t:'Original',k:'mc',tf:true,a:0,s:20,img:'data:image/png;base64,AAAA'});
b.put({id:B.uid(),t:'Second',k:'mc',tf:true,a:0,s:20});b.put({id:B.uid(),t:'Third',k:'mc',tf:true,a:0,s:20});
const base=b.get().questions,local=base.map((q,i)=>i===0?{...q,t:'Local'}:q),remote=base.map((q,i)=>i===0?{...q,t:'Remote'}:q);
let m=B.merge(base,local,remote);assert.equal(m.questions.length,4);
for(let i=0;i<5;i++){m=B.merge(base,local,m.questions);assert.equal(m.questions.length,4);assert.equal(m.questions.filter(q=>q.t==='Local').length,1);assert.equal(m.questions.filter(q=>q.img).length,2)}
const disjoint=B.merge(base,local,base.map((q,i)=>i===1?{...q,t:'Other device'}:q));assert.equal(disjoint.conflicts,0);assert.equal(disjoint.questions[0].t,'Local');assert.equal(disjoint.questions[1].t,'Other device');
assert.equal(B.merge(base,base.slice(1),base).questions.length,2);
console.log('PASS 5 lost-ack retries, preserved media, disjoint edits and deletion');