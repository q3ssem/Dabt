// QA-only: build real action journals by instrumenting the original solution tests.
// No engine or player storage changes. The temporary journals are not shipped.
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {STAGE_CONFIG} from '../03_APPLICATION/ui/stage-policy.js';
const out=process.argv[2]??'/tmp/g2-r03-plans.json';
const qa=fileURLToPath(new URL('./',import.meta.url));
const variants={
 pz_laser:['laser','s.dispatch(','record(s.dispatch.bind(s),'],
 pz_rush:['rush','fresh.action(','record(fresh.action.bind(fresh),'],
 pz_pvalve:['valve','E.step(s,','record(a=>E.step(s,a),'],
 pz_binary:['binary','transition(s,','record(a=>transition(s,a),'],
 pz_door:['door','M.transition(s,','record(a=>M.transition(s,a),'],
 pz_flow:['flow','s.dispatch(','record(s.dispatch.bind(s),'],
 pz_ice:['ice','s.dispatch(','record(s.dispatch.bind(s),'],
 pz_lock:['lock','s.dispatch(','record(s.dispatch.bind(s),'],
 pz_pipe:['pipe','e.rotateTile(i)','record(()=>e.rotateTile(i),{type:"rotate",i})'],
 pz_river:['river','s.dispatch(','record(s.dispatch.bind(s),'],
 pz_stroke:['stroke','s.dispatch(','record(s.dispatch.bind(s),'],
 pz_tan:['tan','s.dispatch(','record(s.dispatch.bind(s),'],
 pz_untangle:['untangle','s.dispatch(','record(s.dispatch.bind(s),']
};
const plans={};
for(const [id,c] of Object.entries(STAGE_CONFIG)){
 const [name,from,to]=variants[id],src=join(qa,'crystal-'+name+'-master'+(name==='rush'?'-migration':'')+'.mjs');
 let body=readFileSync(src,'utf8');assert.ok(body.includes(from),id);
 body=body.replaceAll(from,to);
 // Pipe's original solver selects the stage by state assignment rather than dispatch.
 if(name==='pipe'){assert.ok(body.includes('s.active=id;'));body=body.replace('s.active=id;','s.active=id;record(()=>true,{type:"selectStage",stageId:id});')}
 // Rush includes a deliberate denied skip before the actual solve; record only the master loop.
 if(name==='rush'){body=body.replace("check(!record(fresh.action.bind(fresh),{type:'selectStage',stageId:stages[1].id}),'no skip');","check(!fresh.action({type:'selectStage',stageId:stages[1].id}),'no skip');record(()=>true,{type:'selectStage',stageId:stages[0].id});")}
 const pre='const config='+JSON.stringify(c)+';const journal=[];let current=null;function record(fn,a){const result=fn(a);const k=a.stageId??a.id;if(a.type===config.action&&config.order.includes(k)){current={stage:k,actions:[]};journal.push(current)}else if(current&&!["undo","redo"].includes(a.type))current.actions.push(a);return result;}\n';
 // Existing source has top-level imports, which remain legal after declarations.
 const temp=join(qa,'.g2-r03-journal-'+name+'.mjs');
 try{writeFileSync(temp,pre+body+'\nconsole.log("G2_JOURNAL "+JSON.stringify(journal));\n');
 const log=execFileSync(process.execPath,[temp],{encoding:'utf8',maxBuffer:16*1024*1024});
 const rows=JSON.parse(log.split('\n').find(x=>x.startsWith('G2_JOURNAL ')).slice(11));
 assert.deepEqual(rows.map(x=>x.stage),c.order,id+' stage order');assert.ok(rows.every(x=>x.actions.length),id+' nonempty actions');
 plans[id]=rows;console.log(id,rows.length,rows.reduce((n,x)=>n+x.actions.length,0));
 }finally{rmSync(temp,{force:true})}
}
writeFileSync(out,JSON.stringify(plans));
console.log('JOURNALS',Object.values(plans).flat().length);
