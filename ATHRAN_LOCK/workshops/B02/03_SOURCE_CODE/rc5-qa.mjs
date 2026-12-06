import {rc5DriverFor} from './rc5-driver.mjs';
import {AudioService} from './qa/core/audio.js';import {Scope} from './qa/core/scope.js';
import {Host} from './qa/core/host.js';import{Registry}from './qa/core/registry.js';import{Progress}from './qa/core/progress.js';import{SaveStore}from './qa/core/save.js';import{registerB02,bindB02Actions,stationIds}from './integration.mjs';
const storage={getItem:k=>localStorage.getItem('B02-RC5-QA:'+k),setItem:(k,v)=>localStorage.setItem('B02-RC5-QA:'+k,v)};
const audio=new AudioService(),appScope=new Scope();audio.bindVisibility(document,appScope);const registry=new Registry(),progress=new Progress(storage),host=new Host(registry,{save:new SaveStore(storage),progress,audio});const target=document.querySelector('#target');let current=null;
const ids=registerB02(registry,Object.fromEntries(stationIds.map(stationId=>[stationId,{stationId,id:'pz_qa_'+stationId,version:'engine-lock-rc5'}])),rc5DriverFor);
// Proposed external event adapter; central app is unchanged. Host is sole dispatch/checkpoint path.
bindB02Actions({target,host,scope:appScope,isActive:()=>current!==null});
async function open(id){current=null;await host.open(ids[id],target);current=id;sessionStorage.setItem('B02-RC5-QA-current',id)}
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>open(b.dataset.open);document.querySelector('#close').onclick=()=>{current=null;host.close();sessionStorage.removeItem('B02-RC5-QA-current')};document.querySelector('#sound').onclick=()=>{audio.setMuted(!audio.muted);document.querySelector('#sound').textContent=audio.muted?'الصوت مغلق':'الصوت مفعّل'};window.addEventListener('pagehide',()=>{host.close();appScope.dispose()});const last=sessionStorage.getItem('B02-RC5-QA-current');if(last)await open(last);
