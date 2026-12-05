// TITAN R04.11 — asset tracker on a real temporary tree (read-only behaviour verified).
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {trackAssets,extractReferences} from '../11_MAINTENANCE/asset-tracker.mjs';
import {scanDirectory} from '../11_MAINTENANCE/package-output.mjs';

function tree(files){
 const root=mkdtempSync(join(tmpdir(),'titan-r0411-'));
 for(const [p,body] of Object.entries(files)){const full=join(root,...p.split('/'));mkdirSync(join(full,'..'),{recursive:true});writeFileSync(full,body);}
 return root;
}
const base={
 'p1/driver.mjs':"import {view} from './view.mjs';import '../shared/runtime.mjs';",
 'p1/view.mjs':"export const view=()=>{img.src=assetBase+'assets/'+prefix+mood+'.png';el.innerHTML=`<img src=\"${assetBase}assets/hero.webp\">`;sprite('atlas.png');}",
 'p1/style.css':".a{background:url('assets/bg.png')}.b{background:url(assets/gone.png)}",
 'p1/template.html':'<img src="assets/frame.png">',
 'p1/assets/bg.png':'BG','p1/assets/hero.webp':'HERO','p1/assets/frame.png':'FRAME','p1/assets/atlas.png':'ATLAS',
 'p1/assets/nuha_happy.png':'N1','p1/assets/nuha_worried.png':'N2',
 'p1/assets/unused-old-bg.jpg':'OLD',/* .png would match the conservative assets/${*}.png pattern */'p1/assets/copy-of-bg.png':'BG','p1/notes.md':'draft',
 'p1/SOURCE.json':'{"id":"pz_x"}',
 'shared/runtime.mjs':"export const r=1;",
 'p2/driver.mjs':"const m=await import(base+'engine.js');",
 'p2/engine.js':'x','p2/assets/maybe.png':'M'
};

test('R04.11 extracts imports, css urls, html refs, template and concatenation patterns',()=>{
 const js=extractReferences('a.mjs',base['p1/view.mjs']);
 assert(js.refs.some(r=>r.pattern&&r.spec==='assets/${*}.png'));
 assert(js.refs.some(r=>r.spec==='assets/hero.webp'));assert(js.refs.some(r=>r.spec==='atlas.png'));
 assert.deepEqual(extractReferences('s.css',base['p1/style.css']).refs.map(r=>r.spec),['assets/bg.png','assets/gone.png']);
 assert.equal(extractReferences('d.mjs',base['p2/driver.mjs']).dynamic[0].kind,'computed-import');
 assert.deepEqual(extractReferences('t.html','<a href="https://x.test/a.png"></a><img src="#x">').refs,[]);
});

test('R04.11 classifies used, shared, missing, duplicate and orphan files without touching them',()=>{
 const root=tree(base),before=JSON.stringify(scanDirectory(root));
 const r=trackAssets({root,protect:['SOURCE\\.json$']});
 assert.equal(JSON.stringify(scanDirectory(root)),before);
 for(const used of ['p1/assets/bg.png','p1/assets/hero.webp','p1/assets/frame.png','p1/assets/atlas.png','p1/assets/nuha_happy.png','p1/assets/nuha_worried.png','p1/style.css','p1/template.html','shared/runtime.mjs'])assert(!r.orphans.includes(used),used);
 assert(r.missing.some(m=>m.spec==='assets/gone.png'&&m.from==='p1/style.css'));
 assert(r.duplicates.some(d=>d.paths.includes('p1/assets/bg.png')&&d.paths.includes('p1/assets/copy-of-bg.png')));
 assert(r.orphans.includes('p1/assets/unused-old-bg.jpg'));assert.equal(r.classes.protected,1);
 assert.equal(r.cleanupPlan.destructive,false);assert.equal(r.cleanupPlan.mode,'DRY_RUN');assert.equal(r.cleanupPlan.requiresOwnerApproval,true);
 assert(r.cleanupPlan.candidates.some(c=>c.path==='p1/assets/unused-old-bg.jpg'));
});

test('R04.11 an incomplete package never yields cleanup candidates',()=>{
 const r=trackAssets({root:tree(base)});
 assert.equal(r.referenceScan,'INCOMPLETE');
 assert(!r.cleanupPlan.candidates.some(c=>c.path.startsWith('p2/')));
 assert(r.cleanupPlan.blocked.some(b=>b.path==='p2/assets/maybe.png'&&/incomplete/.test(b.reason)));
});

test('R04.11 a duplicate copy that is still referenced is not a cleanup candidate',()=>{
 const root=tree({'p/driver.mjs':"x.src=assetBase+'assets/a.png';y.src=assetBase+'assets/b.png'",'p/assets/a.png':'SAME','p/assets/b.png':'SAME'});
 const r=trackAssets({root});
 assert.equal(r.duplicates.length,1);assert.equal(r.cleanupPlan.candidates.length,0);assert.equal(r.referenceScan,'COMPLETE');
});
