import * as rules from './engine.js';
import {createView} from './view.mjs';
import {replayModel} from '../replay-model.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {stageBank} from '../stage-bank.mjs';
import {ORDER,stageOf} from './stages.mjs';
// FINAL100: one unchanged replay model per stage over the unchanged engine (the original level keeps its expert
// challenge; the new stages have none). stageBank keeps them in one save (mindlab6:pz_zcur); an old save of the
// original level (its bare replay state) upgrades into stage 1 unchanged.
function stageModel(level){
 const variant=s=>s.mode==='expert'&&level.expert?{...level,...level.expert}:level;
 const fresh=mode=>({...rules.initial(mode==='expert'?{...level,...level.expert}:level),mode,started:false});
 const replay=replayModel({
  create:()=>fresh('classic'),hint:s=>rules.hint(variant(s),s),
  act(s,a){
   if(a?.type==='challenge'){
    if(s.started||!['classic','expert'].includes(a.mode)||a.mode==='expert'&&!level.expert)return {accepted:false,message:'اختر التحدي قبل أول حركة'};
    return {accepted:true,state:fresh(a.mode)};
   }
   const next=rules.reduce(variant(s),s,a);
   return {accepted:Boolean(next),state:next&&{...next,started:true},message:'هذه الحركة غير متاحة.'};
  }
 },level);
 return {...replay,won:raw=>{const s=replay.snapshot(raw);return !!s&&rules.solved(variant(s),s)}};
}
const models=new Map(ORDER.map(id=>[id,stageModel(stageOf(id).level)]));
export const model=stageBank({version:'ZCUR_BANK_F100',order:ORDER,model:id=>models.get(id),legacyId:'pz_zcur',
 isLegacy:x=>x?.schema===1&&Array.isArray(x?.actions)});
export const createDriver=options=>createLegacyDriver(options,{E:model,createView,number:'080',base:new URL('./',import.meta.url)});
