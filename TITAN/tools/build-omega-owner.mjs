// Private preview assembly. Never copy the repository root, proof files or source history.
import {shippedFiles} from './shipped-files.mjs';
import {mkdirSync,copyFileSync,readFileSync,writeFileSync,lstatSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
if(process.env.VERCEL_ENV==='production')throw Error('Owner review only');
process.chdir(root);
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'});
run('TITAN/tools/build-generation.mjs','--check');
for(const n of ['bindings-r02','brain-r02','art-r02','audio-r02','engine-r02','pipes-r02','shadows-r02'])run('09_PREVIEW_QA/omega/'+n+'.mjs');
const out='omega-owner-dist';
mkdirSync(out);
const generation=createHash('sha256').update(readFileSync('GENERATION_MANIFEST.json')).digest('hex');
let files=0;
for(const p of shippedFiles(root)){
 if(['vercel.json','preview-manifest.json'].includes(p))continue;
 if(!lstatSync(p).isFile())throw Error('Expected regular runtime file '+p);
 const dest=join(out,p);mkdirSync(dirname(dest),{recursive:true});copyFileSync(p,dest);files++;
}
writeFileSync(join(out,'preview-manifest.json'),JSON.stringify({version:'SACRED OMEGA R02',generation,commit:process.env.VERCEL_GIT_COMMIT_SHA??null,files,production:false,approval:'OWNER_REVIEW'}));
console.log({files,generation});
