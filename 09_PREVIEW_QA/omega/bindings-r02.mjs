import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const json=p=>JSON.parse(read(p)),gen=json('GENERATION_MANIFEST.json'),sha=p=>createHash('sha256').update(read(p)).digest('hex');
for(const f of Object.values(gen.manifests))assert.equal(f.sha256,sha(f.path));
assert(read('sw.js','utf8').includes(sha('GENERATION_MANIFEST.json')));
const {games}=json('03_APPLICATION/experience/runtime.json');
assert.equal(new Set(games.map(g=>g.game)).size,133);
const pk=json(gen.manifests.packages.path).packages,worlds=json(gen.manifests.worlds.path).worlds;
const brain=worlds.find(w=>w.id==='brain');
let art=0,audio=0;
for(const g of games){
 const domain=g.kind==='puzzle'?pk.find(p=>p.id===g.game).assets:brain.files;
 function check(x){const target=domain.find(f=>f.path===x.path);assert(target&&target.bytes===x.bytes&&target.sha256===x.sha256,x.path)}
 for(const f of Object.values(g.visual??{})){check(f);art++}
 for(const c of Object.values(g.cues))for(const f of Object.values(c)){check(f);audio++}
}
for(const w of worlds){
 assert.equal(w.totalBytes,w.files.reduce((n,t)=>n+t.bytes,0));
 for(const f of w.files.filter(x=>['03_APPLICATION/app.js','03_APPLICATION/experience/experience.mjs','03_APPLICATION/ui/omega-scene-anchor.js'].includes(x.path)))assert.equal(sha(f.path),f.sha256);
}
console.log(JSON.stringify({games:games.length,art,audio,brainFiles:brain.files.length,scope:'binding to manifest, not content playback'}))
