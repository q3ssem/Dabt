import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {receivers} from '../../ATHRAN_LOCK/workshops/B08/src/logic/level.mjs';
import {P4_ML10_23} from '../../ATHRAN/regenesis/production/phoenix4-contracts.mjs';
const sha=p=>createHash('sha256').update(readFileSync(new URL('../../'+p,import.meta.url))).digest('hex');
test('board 23 library strip follows the engine receivers exactly',()=>{
  assert.equal(P4_ML10_23.libraries.length,receivers.length);
  P4_ML10_23.libraries.forEach((l,i)=>{assert.deepEqual([...l.towers].sort(),[...receivers[i].towers].sort());assert.deepEqual([...l.fragments].sort(),[...receivers[i].fragments].sort())})});
test('board 23 has 5 towers with 2 slots each',()=>{assert.equal(P4_ML10_23.towers.length,5);for(const t of P4_ML10_23.towers)assert.equal(t.slots.length,2)});
test('runtime SACRED ART LOCK files match the package SHA256SUMS',()=>{
  const sums=Object.fromEntries(readFileSync(new URL('../../ATHRAN_SOURCE/SACRED_ART_LOCK_R01/SHA256SUMS.txt',import.meta.url),'utf8').trim().split('\n').map(l=>l.split(/\s+/)).map(([h,p])=>[p.replace('02_CORRECTED_ASSETS/',''),h]));
  assert.equal(sha('ATHRAN/regenesis/art/sacred_lock/ml10_13/scale_piece.webp'),sums['ml10_13/scale_piece.webp']);
  assert.equal(sha('ATHRAN/regenesis/art/sacred_lock/ml10_23/board_bg.webp'),sums['ml10_23/board_bg.webp'])});
