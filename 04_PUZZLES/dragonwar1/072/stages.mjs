// ممر الشعاب — stage order (FINAL100): stage 1 is the protected original level (definition.mjs, unchanged art and
// save), then the 20 new stages (f100-stages.mjs). RECT = board rect inside the square scene of a new stage.
import level from './definition.mjs';
import {F100_STAGES} from './f100-stages.mjs';
// FINAL100 r02 (owner decision: one new design for every stage): the original level keeps its geometry, id and save,
// and borrows the art set of the stage in slot 10 (background, surface, goal, gate frame) with its sprites cycled over
// the original level's own obstacle cells.
function legacyArt(){const d=F100_STAGES[9].art,sp=[...new Set(Object.values(d.props??{}))];
 return {dir:d.dir,props:null,sprites:sp.length?sp:null,fit:d.fit,borrowedFrom:F100_STAGES[9].id}}
// Owner decision 2026-12-20: the original board (stage 1) wears the P26 R31 art (sea scene, bay, dhow, red/purple reefs,
// wake/splash, control buttons). Geometry, id, engine and save unchanged; the R31 12-stage campaign is not enabled.
const R31_ART=Object.freeze({r31:true,dir:'assets/r31/'});
export const REEF_STAGES=Object.freeze([{id:'pz_xreef',titleAr:null,level,art:R31_ART},...F100_STAGES]);
export const ORDER=Object.freeze(REEF_STAGES.map(s=>s.id));
const byId=new Map(REEF_STAGES.map(s=>[s.id,s]));
export const stageOf=id=>byId.get(id);
export const RECT=Object.freeze([0.15714285714285708,0.1,0.6857142857142858,0.8]);
