import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(p,'utf8');
const menu=read('NEUROGENESIS/index.html'),lab=read('NEUROGENESIS/R04/lab.mjs'),setup=read('NEUROGENESIS/R04/index.html');
const routes=[...menu.matchAll(/<a [^>]*data-(?:game|classic)="([^"]+)"[^>]* href="([^"]+)"/g)];
assert.equal(new Set(routes.map(x=>x[1])).size,54);
assert.equal(routes.length,54);
for(const id of ['NG21','NG23']){
 assert(!menu.includes('?game='+id));
 assert(menu.includes('data-game="'+id+'" data-hold="cognitive"'));
 assert(!setup.includes('value="'+id+'"'));
}
assert(lab.includes('if(held(selected))holdNotice();else{'));
assert(lab.includes('if(!game.value||held(game.value))return holdNotice()'));
const brain=JSON.parse(read('03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json')).worlds.find(x=>x.id==='brain');
for(const p of ['NEUROGENESIS/index.html','NEUROGENESIS/R04/index.html','NEUROGENESIS/R04/lab.mjs']){
 assert.equal(brain.files.find(f=>f.path===p).sha256,createHash('sha256').update(read(p)).digest('hex'));
}
console.log('PASS 54 unique launch links, two held cards, setup and direct guards, three offline pins (static)');
