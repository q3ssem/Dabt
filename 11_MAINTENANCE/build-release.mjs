// R04.17/R04.18 — release build from an allowlist (TITAN).
// Copies only production paths into a new output directory, then proves that no developer
// tooling (control center, studio, QA, handoff, maintenance, SDK) is inside and that every
// reference in the output resolves. Never overwrites an existing output.
import {mkdirSync,copyFileSync,existsSync,writeFileSync,readFileSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {scanDirectory} from './package-output.mjs';
import {auditProductionInventory} from './release-channel.js';
import {trackAssets} from './asset-tracker.mjs';

export const PRODUCTION_ALLOWLIST=Object.freeze(['03_APPLICATION/','02_CORE/']);
// Core modules that exist only for developer tooling are excluded even inside 02_CORE.
export const DEV_ONLY=Object.freeze([]);
const BLOCKED_TEXT=/control-center|creation-studio|12_STUDIO|12_SDK|09_QA\/|01_HANDOFF/;

export function buildRelease({sourceRoot,outDir,allow=PRODUCTION_ALLOWLIST,entry='03_APPLICATION/index.html'}){
 if(existsSync(outDir))throw Error('output exists; release builds are never overwritten');
 const files=scanDirectory(sourceRoot).filter(f=>allow.some(a=>f.path.startsWith(a))&&!DEV_ONLY.includes(f.path));
 for(const f of files){const to=join(outDir,...f.path.split('/'));mkdirSync(dirname(to),{recursive:true});copyFileSync(join(sourceRoot,...f.path.split('/')),to);}
 const output=scanDirectory(outDir),paths=output.map(f=>f.path);
 const inventory=auditProductionInventory(paths);
 const leaks=output.filter(f=>/\.(?:m?js|html?|css|json)$/i.test(f.path)&&BLOCKED_TEXT.test(readFileSync(join(outDir,...f.path.split('/')),'utf8'))).map(f=>f.path);
 const refs=trackAssets({root:outDir,entries:[entry]});
 const unreachable=refs.orphans.filter(p=>!/\.md$/i.test(p));
 const report={status:inventory.pass&&!leaks.length&&!refs.missing.length?'PASS':'BLOCKED',files:output.length,bytes:output.reduce((a,f)=>a+f.bytes,0),blockedPaths:inventory.blocked,devReferences:leaks,missingReferences:refs.missing,referenceScan:refs.referenceScan,notReachableFromEntry:unreachable,inventory:output};
 writeFileSync(join(outDir,'..',(outDir.split(/[\\/]/).pop())+'.release-report.json'),JSON.stringify({...report,inventory:undefined},null,1));
 return report;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [src,out]=process.argv.slice(2);if(!src||!out){console.error('usage: build-release.mjs <sourceRoot> <outDir>');process.exit(2);}
 const r=buildRelease({sourceRoot:src,outDir:out});console.log(JSON.stringify({...r,inventory:r.inventory.length},null,1));process.exitCode=r.status==='PASS'?0:1;
}
