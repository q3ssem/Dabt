// R03: enumerate checked-in runtime candidates on the actual checkout, never guess bytes.
// A separate offline browser certification is required before claiming full world readiness.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,statSync,existsSync,renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {shippedFiles} from './shipped-files.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const shipped=new Set(shippedFiles(root));
const files=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',maxBuffer:64*1024*1024}).split('\0').filter(Boolean).sort();
const ext=/\.(?:html|m?js|json|css|webp|png|jpe?g|avif|gif|svg|woff2?|ttf|otf|wav|ogg|m4a|mp3|aac|webm|mp4)$/i;
const ignored=/(?:^|\/)(?:node_modules|\.git|__pycache__|tests?|__tests__|fixtures|screenshots?|reports?|archives?|backups?|reference|references|source_art|raw_art|originals|dist|coverage|[0-9]+_QA(?:_[^/]+)?|[0-9]+_DOCS?|[0-9]+_REPORTS?|[0-9]+_ARCHIVE)(?:\/|$)/i;
const testName=/(?:^|\/)(?:test[-_]|qa[-_]|audit[-_]|validate[-_]|verify[-_]|benchmark[-_])|\.(?:test|spec)\.(?:m?js|json)$/i;
const safe=p=>/^[a-zA-Z0-9_.\/-]+$/.test(p)&&p.split('/').every(s=>s&&s!=='.'&&s!=='..');
const runtime=p=>ext.test(p)&&!ignored.test(p)&&!testName.test(p);
const shared=p=>/^(02_CORE\/|03_APPLICATION\/(?:ui\/|assets\/|[^/]+\.(?:m?js|css)))/.test(p)&&runtime(p);
// NG art index paths are authoritative runtime members, even when a semantic folder is named archive.
const ngIndexed=new Set();
for(const indexPath of files.filter(p=>/^NEUROGENESIS\/art\/NG\d{2}\/index\.json$/.test(p))){
 const dir=indexPath.slice(0,-'index.json'.length);
 const idx=JSON.parse(readFileSync(root+indexPath,'utf8'));
 for(const a of idx.assets){const p=dir+a.path;if(!safe(p)||!ext.test(p))throw Error('invalid indexed NG art path: '+p);ngIndexed.add(p);}
}
const sea=p=>p.startsWith('SEVEN_SEAS/07_LAB/seven-seas-host/')&&runtime(p);
// Approved brain audio includes Opus even though the general visual/audio extension filter excludes it.
const brainCues=new Set(JSON.parse(readFileSync(root+'03_APPLICATION/experience/runtime.json','utf8')).games.filter(g=>g.policy==='classic-hooks'||g.policy==='phoenix').flatMap(g=>['entry','finish'].flatMap(c=>Object.values(g.cues?.[c]??{}).map(f=>f.path))));
for(const p of brainCues)if(!/^NEUROGENESIS\/experience\/[^/]+\/audio\/(?:entry|finish)\.(?:opus|wav)$/.test(p))throw Error('Unexpected approved brain cue path: '+p);
const brain=p=>brainCues.has(p)||ngIndexed.has(p)||p==='NEUROGENESIS/R02/models.mjs'||p==='NEUROGENESIS/R03/lab.css'||((/^NEUROGENESIS\/(?:R04\/|WAVE_2\/|WAVE_3\/|CHALLENGERS\/|art\/|audio\/|experience\/|[^/]+\.(?:html|m?js|css|json)$)/.test(p)&&runtime(p))||(/^LEGACY_NEURO\/(?:fonts\/|ui\/|upgrade\/|audio\/|treasure\/|legacy\/|watercolor\/|assessment\/|ds\/|motion\/|atheran\/|[^/]+\.(?:html|m?js|css|json)$)/.test(p)&&runtime(p))||p==='LEGACY_NEURO/qa/assessment-engine/Dabt_Assessment_Engine_v1.3.js');
const athranRequiredRuntime=new Set(['ATHRAN/regenesis/art/sacred_alpha/ml10_20/verify_stamp.webp','ATHRAN_LOCK/workshops/B08/reference/station-character.json']);
const athran=p=>athranRequiredRuntime.has(p)||(p.startsWith('ATHRAN/regenesis/')||/^ATHRAN_LOCK\/workshops\/B0[1-8]\//.test(p))&&runtime(p);
const plans=[
 {id:'seas',entry:'SEVEN_SEAS/07_LAB/seven-seas-host/index.html',select:sea,required:['SEVEN_SEAS/07_LAB/seven-seas-host/stations.js','SEVEN_SEAS/07_LAB/seven-seas-host/workshop/B04/story.json']},
 {id:'brain',entry:'NEUROGENESIS/index.html',select:brain,required:[...ngIndexed,...brainCues,'NEUROGENESIS/R04/index.html','NEUROGENESIS/WAVE_2/index.html','NEUROGENESIS/WAVE_3/index.html','NEUROGENESIS/CHALLENGERS/index.html','NEUROGENESIS/phoenix-manifest.mjs','NEUROGENESIS/classic-play.html','NEUROGENESIS/classic-play.js','NEUROGENESIS/classic-adapter.js','NEUROGENESIS/classic-capsule.html','NEUROGENESIS/classic-play.css','NEUROGENESIS/classic-summary.html','LEGACY_NEURO/engine-core.js','LEGACY_NEURO/engine-layout.css','LEGACY_NEURO/index.html','LEGACY_NEURO/audio/mindlab-audio.js','LEGACY_NEURO/treasure/app.js','LEGACY_NEURO/legacy/deep.js','LEGACY_NEURO/watercolor/atheran-ink.js','LEGACY_NEURO/assessment/sync.js','LEGACY_NEURO/ds/play-kit.css','LEGACY_NEURO/qa/assessment-engine/Dabt_Assessment_Engine_v1.3.js']},
 {id:'athran',entry:'ATHRAN/regenesis/index.html',select:athran,required:['ATHRAN/regenesis/stations.json','ATHRAN/regenesis/production/binding.mjs',...athranRequiredRuntime,'ATHRAN_LOCK/workshops/B01/03_SOURCE_CODE/ml10_01/driver.js','ATHRAN_LOCK/workshops/B05/integration/driver.mjs','ATHRAN_LOCK/workshops/B08/src/logic/host-adapter.mjs']}
];
const meta=new Map();
function member(path){
 if(!safe(path))throw Error('unsafe runtime filename: '+path);
 if(meta.has(path))return meta.get(path);
 const b=readFileSync(root+path);if(b.subarray(0,42).toString().startsWith('version https://git-lfs.github.com/spec/'))throw Error('unresolved LFS '+path);
 if(b.byteLength>12*1024*1024)throw Error('runtime file exceeds manual batch cap: '+path+' '+b.byteLength);
 const f={path,bytes:b.byteLength,sha256:createHash('sha256').update(b).digest('hex')};meta.set(path,f);return f;
}
const worlds=plans.map(p=>{
 const chosen=files.filter(f=>shipped.has(f)&&(shared(f)||p.select(f)));
 const set=new Set(chosen);
 for(const f of [p.entry,...p.required])if(!set.has(f))throw Error('required runtime path not selected: '+f);
 const members=chosen.map(member);
 return {id:p.id,entry:p.entry,files:members,totalBytes:members.reduce((n,f)=>n+f.bytes,0)};
});
const result={schemaVersion:1,kind:'mindlab6-offline-worlds',worlds};
const output=root+'03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json';
const previous=existsSync(output)?readFileSync(output,'utf8'):null;
const serialized=JSON.stringify(result,null,previous?.startsWith('{\n  ')?2:undefined)+'\n';
const unchanged=previous!==null&&isDeepStrictEqual(JSON.parse(previous),result);
if(process.argv.includes('--check')){if(!unchanged)throw Error('world manifest out of date');}
else if(!unchanged){const temporary=output+'.new-'+process.pid;writeFileSync(temporary,serialized);renameSync(temporary,output);}
console.log('WORLD_INVENTORY_SUMMARY '+JSON.stringify(worlds.map(w=>({id:w.id,files:w.files.length,bytes:w.totalBytes}))));
if(process.argv.includes('--emit')){
 const size=6000,parts=Math.ceil(serialized.length/size);
 for(let i=0;i<parts;i++)console.log('WORLD_MANIFEST_PART '+i+'/'+parts+' '+JSON.stringify(serialized.slice(i*size,(i+1)*size)));
}
