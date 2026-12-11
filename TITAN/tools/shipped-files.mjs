// Shared allowlist of the playable tree. Used by the RC2 build (which copies these files)
// and by the generation builder (which hashes the same files into GENERATION_MANIFEST.json),
// so the generation identity always describes exactly what ships.
import {readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
export const ALLOW=['index.html','sw.js','GENERATION_MANIFEST.json','manifest.webmanifest','preview-manifest.json','vercel.json','02_CORE/','03_APPLICATION/','04_PUZZLES/','NEUROGENESIS/','LEGACY_NEURO/','SEVEN_SEAS/','ATHRAN/','ATHRAN_LOCK/workshops/','05_G5_ART/'];
export const BLOCK=/(^|\/)(09_QA|09_PREVIEW_QA|preview-qa|TITAN|\.github)(\/|$)|^ATHRAN\/qa\/|(^|\/)\.[^/]+$/;
// MINDLAB VI: developer notes and tooling scripts never ship (README/notes *.md, *.py helpers)
export const DEV_ONLY=/\.(md|py)$/i;
// Atheran engine lock: ship only the runtime parts of each locked workshop (drivers, engines, levels,
// drawn art, audio, character assets); never tests, proofs, witnesses, reports or tooling.
export const LOCK_RUNTIME=/^ATHRAN_LOCK\/workshops\/B0[1-8]\/(03_SOURCE_CODE|05_SEPARATED_ASSETS|06_ICONS|07_AUDIO|RC5\/ATHRAN_STATIONS|02_LOGIC_AND_LEVELS\/ml10_\d\d\.json$|logic|integration|assets|character\.(css|mjs)$|dialogues\.(mjs|json)$|puzzles|style\.css$|src|reference\/station-character\.json$)/;
export const LOCK_BLOCK=/\.test\.[cm]?js$|\.(py|md|tap|txt|zip)$|(^|\/)(tests?|qa|proof|internal|evidence)(\/|$)|witness(?!_seal)|proof|enumeration|INTERNAL_|LEVEL_PROOF|PROVENANCE|provenance|QA\.json$|browser-lab|\/(lab|main|qa|rc5-qa|play)\.mjs$|\.html$/i;
export const lockOk=p=>!p.startsWith('ATHRAN_LOCK/')||(LOCK_RUNTIME.test(p)&&!LOCK_BLOCK.test(p));
export function shippedFiles(root,retired=new Set()){
const files=[];(function walk(d){for(const n of readdirSync(join(root,d)).sort()){const p=d?d+'/'+n:n;if(n==='.git')continue;const st=statSync(join(root,p));if(st.isDirectory())walk(p);else if(ALLOW.some(a=>a.endsWith('/')?p.startsWith(a):p===a)&&!BLOCK.test(p)&&!DEV_ONLY.test(p)&&lockOk(p)&&!retired.has(p))files.push(p);}})('');
 return files;
}
