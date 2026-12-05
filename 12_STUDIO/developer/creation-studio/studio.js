// R04.42 — Creation Studio (development only). Uses the real SDK validators and core modules.
// No publish action exists here: output is a JSON download for the production pipeline.
import {lightsOut} from '../../../02_CORE/level-generator.js';
import {validateJourney} from '../../../02_CORE/journey-registry.js';
import {simulateDialogue,validateDialogue} from '../../../12_SDK/story/story-sdk.js';
import {LOCKED_HEROINES} from '../../../12_SDK/story/world.js';
import {Registry} from '../../../02_CORE/registry.js';
import {Host} from '../../../02_CORE/host.js';
const $=s=>document.querySelector(s),show=(sel,x)=>{$(sel).textContent=typeof x==='string'?x:JSON.stringify(x,null,1)};
const tabs=[['validation','التحقق'],['engine','المحركات'],['level','المراحل'],['asset','الأصول'],['story','القصص والرحلات'],['characters','الشخصيات'],['map','الخريطة'],['dialogue','الحوار'],['preview','المعاينة'],['export','تصدير']];
for(const [id,label] of tabs){const b=document.createElement('button');b.type='button';b.className='ml-button ml-button--quiet';b.textContent=label;b.dataset.go=id;b.onclick=()=>open(id);$('#tabs').append(b)}
function open(id){for(const s of document.querySelectorAll('section'))s.classList.toggle('on',s.dataset.tab===id);for(const b of document.querySelectorAll('[data-go]'))b.setAttribute('aria-pressed',String(b.dataset.go===id))}
open('validation');
const base=new URL('../../../qa-pipeline/trial/',import.meta.url),state={points:[]};
const get=async p=>{try{const r=await fetch(new URL(p,base));return r.ok?r.json():null}catch{return null}};
const report=await get('PIPELINE_REPORT.json'),bundle=await get('journeys/trial_harbor.json'),manifest=await get('engine.manifest.json');
show('#engineOut',{templates:['toggle-grid'],factory:'node 12_SDK/factory/factory.mjs create --id pz_x --template toggle-grid --out <dir> --seed <seed>',lastPipeline:report?report.stages.map(s=>s.stage+':'+(s.pass?'PASS':'FAIL')):'run node 11_MAINTENANCE/pipeline.mjs first'});
let mod=null;if(manifest){try{mod=await import(new URL(`packages/${manifest.id}/${manifest.version}/driver.mjs`,base).href)}catch{}}
$('#levelJson').value=JSON.stringify(mod?.levels?.free_1??{n:3,board:[1,0,0,0,1,0,0,0,1]});
$('#solveLevel').onclick=()=>{try{const l=JSON.parse($('#levelJson').value);if(!lightsOut.check(l))return show('#levelOut','مرحلة غير صالحة');const s=lightsOut.solve(l);show('#levelOut',{solvable:s.count>0,unique:s.count===1,minMoves:s.minMoves,presses:s.presses})}catch(e){show('#levelOut','JSON غير صالح: '+e.message)}};
$('#assetFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const {imageInfo}=await import('./image-info.js');show('#assetOut',{name:f.name,bytes:f.size,...imageInfo(new Uint8Array(await f.arrayBuffer())),final:false,note:'provenance must be recorded before an asset counts as final art'})};
$('#journeyJson').value=JSON.stringify(bundle?.journey??{},null,1);
$('#checkJourney').onclick=()=>{try{const j=validateJourney(JSON.parse($('#journeyJson').value),{engines:new Set(manifest?[manifest.id]:[]),characters:new Set(LOCKED_HEROINES.map(c=>c.id))});show('#journeyOut',{valid:true,status:j.status,stations:j.stations.length})}catch(e){show('#journeyOut',{valid:false,error:e.message})}};
const tb=$('#chars tbody');for(const c of LOCKED_HEROINES){const tr=document.createElement('tr');for(const v of [c.id,c.name,c.locked?'مقفلة (تعديل بمرجع معتمد فقط)':'—',c.art.path+' @'+c.art.gitBlob.slice(0,8)]){const td=document.createElement('td');td.textContent=v;tr.append(td)}tb.append(tr)}
const cv=$('#map'),g=cv.getContext('2d');const draw=()=>{g.clearRect(0,0,cv.width,cv.height);state.points.forEach((p,i)=>{g.fillStyle='#84552e';g.beginPath();g.arc(p.x*cv.width,p.y*cv.height,10,0,7);g.fill();g.fillStyle='#fff';g.font='12px sans-serif';g.fillText(String(i+1),p.x*cv.width-4,p.y*cv.height+4)});show('#mapOut',{points:state.points})};
cv.addEventListener('pointerup',e=>{const r=cv.getBoundingClientRect();state.points.push({station:'station_'+(state.points.length+1),x:+((e.clientX-r.left)/r.width).toFixed(3),y:+((e.clientY-r.top)/r.height).toFixed(3)});draw()});
$('#dialogueJson').value=JSON.stringify(bundle?.dialogues?.[0]??{},null,1);
$('#simulate').onclick=()=>{try{const d=JSON.parse($('#dialogueJson').value);validateDialogue(d,{speakers:new Set(LOCKED_HEROINES.map(c=>c.id))});show('#dialogueOut',simulateDialogue(d))}catch(e){show('#dialogueOut',{valid:false,error:e.message})}};
let host=null;
$('#previewStory').onclick=async()=>{host?.close();if(!mod)return $('#previewStatus').textContent='لا توجد حزمة معاينة';const r=new Registry();r.register({id:manifest.id,version:'preview'},async()=>({createDriver:ctx=>mod.createDriver({...ctx,levelId:'story'})}));host=new Host(r,{});await host.open(manifest.id,$('#previewStage'));$('#previewStatus').textContent='معاينة: '+manifest.id+' / story'};
$('#export').onclick=()=>{const blob=new Blob([JSON.stringify({level:$('#levelJson').value,journey:$('#journeyJson').value,dialogue:$('#dialogueJson').value,map:state.points},null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='studio-export.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('#validateAll').onclick=()=>{const results={};$('#solveLevel').click();results.level=JSON.parse($('#levelOut').textContent);$('#checkJourney').click();results.journey=JSON.parse($('#journeyOut').textContent);$('#simulate').click();results.dialogue=JSON.parse($('#dialogueOut').textContent);results.pipeline=report?report.stages.every(s=>s.pass):null;results.pass=!!(results.level.solvable&&results.journey.valid&&!results.dialogue.unreachable?.length&&results.pipeline);show('#validationOut',results);window.__studioValidation=results};
window.__studio={ready:true,hasPackage:!!mod,publishControls:document.querySelectorAll('[data-publish],#publish').length};
