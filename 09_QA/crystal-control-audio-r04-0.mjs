import assert from 'node:assert/strict';
import {HARP_FREQUENCIES,harpActionAudio} from '../04_PUZZLES/dragonwar1/081/driver.mjs';
import harp from '../04_PUZZLES/dragonwar1/081/definition.mjs';
import {createEngine,rules,solve} from '../04_PUZZLES/dragonwar1/081/engine.js';
import map from '../04_PUZZLES/dragonwar1/050/definition.mjs';
import {act} from '../04_PUZZLES/dragonwar1/050/engine.js';
globalThis.Audio=class {constructor(src){this.src=src}};
assert.equal(HARP_FREQUENCIES.length,5);
const notes=HARP_FREQUENCIES.map((_,i)=>harpActionAudio({type:'pluck',note:i+1}).src);
assert.equal(new Set(notes).size,5);
for(const src of notes){const wav=Buffer.from(src.split(',')[1],'base64');assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.readUInt32LE(24),22050);assert.equal(wav.readUInt32LE(40),9702*2)}
assert.equal(harpActionAudio({type:'pluck',note:0}),undefined);assert.equal(harpActionAudio({type:'hint'}),undefined);
const game=createEngine(harp,rules);const answer=solve(harp);assert.equal(answer.length,1);for(const note of answer[0])assert.ok(game.dispatch({type:'pluck',note}).ok);assert.ok(game.isSolved());
assert.deepEqual(act(map,map.start,{dy:0,dx:-1}),[0,-1,0]);
console.log(JSON.stringify({distinctHarpNotes:5,harpSolution:true,mapKeyboardMove:true,ruleChanges:false}));
