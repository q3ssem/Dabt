// ممر الشعاب — stage order (FINAL100): stage 1 is the protected original level (definition.mjs, unchanged art and
// save), then the 20 new stages (f100-stages.mjs). RECT = board rect inside the square scene of a new stage.
import level from './definition.mjs';
import {F100_STAGES} from './f100-stages.mjs';
export const REEF_STAGES=Object.freeze([{id:'pz_xreef',titleAr:null,level,art:null},...F100_STAGES]);
export const ORDER=Object.freeze(REEF_STAGES.map(s=>s.id));
const byId=new Map(REEF_STAGES.map(s=>[s.id,s]));
export const stageOf=id=>byId.get(id);
export const RECT=Object.freeze([0.15714285714285708,0.1,0.6857142857142858,0.8]);
