import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {projectCharacter,POSES} from '../src/character-state.mjs';
const stations=JSON.parse(fs.readFileSync(new URL('../reference/station-character.json',import.meta.url)));
for(const [id,s] of Object.entries(stations)){
 for(const [phase,pose] of Object.entries(POSES))test(`${id} ${phase}`,()=>{const result=projectCharacter(s,{solved:phase==='SUCCESS',hasProgress:true},{kind:phase,feedback:'قيد تجريبي'});assert.equal(result.phase,phase);assert.equal(result.pose,pose);assert.equal(result.discovery,phase==='SUCCESS'?s.artifact:null);assert.equal(result.character,s.character);});
 test(`${id} false success blocked`,()=>assert.equal(projectCharacter(s,{solved:false},{kind:'SUCCESS'}).discovery,null));
 test(`${id} restore`,()=>{assert.equal(projectCharacter(s,{solved:false,hasProgress:true},{kind:'RESTORE'}).phase,'INTERACT');assert.equal(projectCharacter(s,{solved:false,hasProgress:false},{kind:'RESTORE'}).phase,'START');assert.equal(projectCharacter(s,{solved:true},{kind:'RESTORE'}).phase,'SUCCESS');});
 test(`${id} reset`,()=>assert.equal(projectCharacter(s,{solved:false},{kind:'RESET'}).phase,'START'));
 test(`${id} feedback`,()=>assert.equal(projectCharacter(s,{solved:false},{kind:'ERROR',feedback:'موضع غير قانوني'}).dialogue,'موضع غير قانوني'));
}
test('reject unknown outcome',()=>assert.throws(()=>projectCharacter(stations.ml10_23,{solved:false},{kind:'WIN_NOW'})));
test('reject missing verified solved flag',()=>assert.throws(()=>projectCharacter(stations.ml10_23,{})));
