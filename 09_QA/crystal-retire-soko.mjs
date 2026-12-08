import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {registerDragonWar} from '../04_PUZZLES/dragonwar1/register.mjs';
import {STAGE_CONFIG} from '../03_APPLICATION/ui/stage-policy.js';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const ledger=read('04_PUZZLES/PUZZLE_REGISTRY.json'),manifest=read('04_PUZZLES/PACKAGE_MANIFESTS.json'),routes=read('03_APPLICATION/content/routes.json');
assert.equal(ledger.puzzles.length,85);assert.equal(manifest.count,85);assert.equal(routes.puzzles.filter(p=>p.visibility==='normal').length,77);assert.ok(!ledger.active.includes('pz_soko'));assert.ok(!manifest.packages.some(p=>p.id==='pz_soko'));assert.ok(!routes.puzzles.some(p=>p.id==='pz_soko'));assert.ok(!routes.sections.some(s=>s.puzzleIds?.includes('pz_soko')));assert.ok(!STAGE_CONFIG.pz_soko);assert.equal(Object.values(STAGE_CONFIG).reduce((n,c)=>n+c.order.length,0),198);assert.ok(!existsSync(new URL('../04_PUZZLES/dragonwar1/055/driver.mjs',import.meta.url)));const ids=[];registerDragonWar({register:p=>ids.push(p.id)},ledger,{packages:manifest,importer:{load(){}}});assert.equal(ids.length,85);assert.ok(!ids.includes('pz_soko'));console.log('Puzzle 055 retirement passed');
