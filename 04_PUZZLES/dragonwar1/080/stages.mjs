// بوابات المرجان — stage order (FINAL100): stage 1 is the protected original level (definition.mjs, its expert
// challenge, art and save unchanged), then the 20 new stages (f100-stages.mjs). RECT = board rect in the square scene.
import level from './definition.mjs';
import {F100_STAGES} from './f100-stages.mjs';
// FINAL100 r02 (owner decision: one new design for every stage): the original level keeps its geometry, id and save,
// and borrows the art set of the stage in slot 10 (background, surface, goal, gate frame) with its sprites cycled over
// the original level's own obstacle cells.
function legacyArt(){const d=F100_STAGES[9].art,sp=[...new Set(Object.values(d.props??{}))];
 return {dir:d.dir,props:null,sprites:sp.length?sp:null,fit:d.fit,borrowedFrom:F100_STAGES[9].id}}
export const CORAL_STAGES=Object.freeze([{id:'pz_zcur',titleAr:null,level,art:legacyArt()},...F100_STAGES]);
export const ORDER=Object.freeze(CORAL_STAGES.map(s=>s.id));
const byId=new Map(CORAL_STAGES.map(s=>[s.id,s]));
export const stageOf=id=>byId.get(id);
export const RECT=Object.freeze([0.16666666666666669,0.1,0.6666666666666666,0.8]);
