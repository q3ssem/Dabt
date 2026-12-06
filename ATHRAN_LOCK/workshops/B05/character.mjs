import {dialogues} from './dialogues.mjs';
export const POSES=Object.freeze({START:'welcome',INTERACT:'thinking',ERROR:'worried',HINT:'curious',SUCCESS:'happy'});
const portrait=new URL('./assets/characters/ward_portrait.webp',import.meta.url).href;
const base=new URL('./assets/characters/',import.meta.url);
// A view-only adapter. Host/application must call after its actual dispatch/restore;
// this module never dispatches moves, validates gameplay, awards or writes saves.
export function characterModel(id,event,verifiedPoses=[]){
 if(!Object.hasOwn(dialogues,id))throw new TypeError('unknown station');
 if(!event||typeof event.solved!=='boolean'||!['START','INTERACT','ERROR','HINT','SUCCESS','RESET','RESTORE'].includes(event.kind))throw new TypeError('invalid engine outcome');
 let phase=event.solved?'SUCCESS':event.kind;
 if(phase==='SUCCESS'&&!event.solved)throw new Error('success not verified');
 if(phase==='RESET')phase='START';
 if(phase==='RESTORE')phase=event.hasProgress?'INTERACT':'START';
 const pose=POSES[phase], available=verifiedPoses.includes(pose);
 const detail=event.message;
 if(['ERROR','HINT'].includes(phase)&&(typeof detail!=='string'||!detail.trim()))throw new Error('state-specific message required');
 return Object.freeze({phase,pose,assetStatus:available?'VERIFIED_POSE':'PORTRAIT_FALLBACK',src:available?new URL(`ward-${pose}.webp`,base).href:portrait,text:dialogues[id][phase]??detail});
}
export function mountCharacter(target,id,{verifiedPoses=[],signal}={}){
 if(!Object.hasOwn(dialogues,id))throw new TypeError('unknown station');
 if(signal?.aborted)throw new Error('aborted');
 const doc=target.ownerDocument, root=doc.createElement('section'),img=doc.createElement('img'),panel=doc.createElement('div'),name=doc.createElement('strong'),speech=doc.createElement('p');
 root.className='ward-guide'; root.dir='rtl';img.alt='ورد — قارئة الأدلة';img.width=124;img.height=124;name.textContent='ورد — قارئة الأدلة';speech.setAttribute('aria-live','polite');panel.append(name,speech);root.append(img,panel);target.append(root);
 let closed=false;function dispose(){if(closed)return;closed=true;signal?.removeEventListener('abort',dispose);img.removeAttribute('src');root.remove();}
 signal?.addEventListener('abort',dispose,{once:true});
 function update(event){if(closed)return false;const m=characterModel(id,event,verifiedPoses);root.dataset.phase=m.phase;root.dataset.pose=m.pose;root.dataset.assetStatus=m.assetStatus;img.src=m.src;speech.textContent=m.text;return m;}
 update({kind:'START',solved:false});return Object.freeze({update,dispose});
}
