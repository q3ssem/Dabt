import {projectCharacter} from './character.mjs';
// Read-only presentation adapter. Caller supplies an authoritative event after Host.dispatch.
export function mountCharacter({target,stations,stationId,availablePaths,assetRoot,signal}) {
  if(signal?.aborted)throw new Error('aborted');
  const root=target.ownerDocument.createElement('section');root.className='character-panel';root.dir='rtl';
  const image=target.ownerDocument.createElement('img');image.className='character-image';image.alt='';image.draggable=false;
  const text=target.ownerDocument.createElement('div');text.className='character-dialogue';
  const name=target.ownerDocument.createElement('strong');const dialogue=target.ownerDocument.createElement('p');dialogue.setAttribute('aria-live','polite');
  const discovery=target.ownerDocument.createElement('p');discovery.className='character-discovery';discovery.hidden=true;
  text.append(name,dialogue,discovery);root.append(image,text);target.append(root);
  let disposed=false,last;
  function dispose(){if(disposed)return;disposed=true;signal?.removeEventListener('abort',dispose);image.removeAttribute('src');root.remove();}
  signal?.addEventListener('abort',dispose,{once:true});
  function render(event){if(disposed)throw new Error('disposed');const state=projectCharacter(stations,stationId,event,availablePaths);root.dataset.state=state.state;root.dataset.assetStatus=state.assetStatus;
    if(state.asset&&state.asset!==last){image.src=new URL(state.asset,assetRoot).href;last=state.asset;}else if(!state.asset){image.removeAttribute('src');last=undefined;}
    image.hidden=!state.asset;name.textContent=({noha:'نهى',roaa:'رواء',ward:'ورد'})[state.character];dialogue.textContent=state.dialogue;discovery.hidden=!state.discovery;discovery.textContent=state.discovery??'';return state;
  }
  return Object.freeze({render,dispose});
}
