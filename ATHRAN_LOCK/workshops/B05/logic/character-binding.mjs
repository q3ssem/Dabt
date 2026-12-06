import {characterModel} from '../character.mjs';
import {makeSession} from './rules.mjs';
// Candidate logic-to-view binding, NOT a replacement for PROJECT ZERO Host.
export function createCandidateBinding(id,verifiedPoses=[]){const session=makeSession(id);const toView=event=>characterModel(id,event,verifiedPoses);return Object.freeze({start:()=>toView({kind:'START',solved:false}),dispatch:a=>toView(session.dispatch(a)),restore:d=>toView(session.restore(d)),serialize:session.serialize,validateState:session.validateState,snapshot:session.snapshot,isSolved:session.isSolved});}
