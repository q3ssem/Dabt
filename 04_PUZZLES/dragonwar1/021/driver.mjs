import definition from './definition.mjs';
import {create, act, hint} from './engine.js';
import {mount, render} from './authored-view.js';
import {replayModel} from '../replay-model.mjs';
import {createReplayView} from '../replay-view.mjs';
import {createLegacyDriver} from '../runtime.mjs';

const model = replayModel({create, act, hint}, definition);
const offlineAssets=["assets/w02-r18c/L02_seat.webp", "assets/w02-r18c/L03_abalone.webp", "assets/w02-r18c/L03_conch.webp", "assets/w02-r18c/L03_cowrie.webp", "assets/w02-r18c/L03_nautilus.webp", "assets/w02-r18c/L03_scallop.webp", "assets/w02-r18c/L03_tone.webp", "assets/w02-r18c/L04_cracked.webp", "assets/w02-r18c/L04_focus.webp", "assets/w02-r18c/L07_reward.webp", "assets/w02-r18c/pearltex.webp"];

// Functional note playback stays on the original shell audio service.
// Suppress only createLegacyDriver's generic tone channel.
export function createDriver(options){
 const audio=options.services.audio;
 return createLegacyDriver({...options,services:{...options.services,audio:undefined}},{
  E:model,number:'021',base:new URL('./',import.meta.url),offlineAssets,
  createView(context){
   let action,previous;
   const view=createReplayView({...context,audio},{
    mount,model,render(main,state){
     const placed=action?.type==='slot'?action.args?.[0]:null;
     const changed=placed!=null&&previous&&state.slots[placed]!=null&&previous.slots[placed]!==state.slots[placed];
     render(main,state,context.assetURL,changed?placed:null);
     previous=state;
    }
   });
   return {
    setState(raw,next,error){audio?.stop();action=error?null:next;try{return view.setState(raw,next,error)}finally{action=null}},
    dispose(){audio?.stop();return view.dispose()}
   };
  }
 });
}

