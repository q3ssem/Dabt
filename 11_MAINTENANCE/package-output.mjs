// R04.10 build-time clean package output (TITAN).
// Builds a fresh output directory that contains exactly the manifest files, verified by
// size and SHA-256 against the actual source bytes. Never copies a whole folder, never
// overwrites an existing output and never deletes or modifies the source.
// Reference completeness (dynamic imports, CSS url(), level data links) is the job of the
// R04.11 asset tracker; this report states it as NOT_EXECUTED instead of assuming it.
import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,lstatSync,mkdirSync,writeFileSync,existsSync,copyFileSync,realpathSync} from 'node:fs';
import {join,relative,sep,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validatePackage} from '../02_CORE/package-contract.js';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');

// Actual inventory of a directory. Symlinks and special files are refused, not followed.
export function scanDirectory(root){
 const top=realpathSync(root),out=[];
 (function walk(dir){
  for(const name of readdirSync(dir).sort()){
   const full=join(dir,name),st=lstatSync(full);
   if(st.isSymbolicLink())throw Error('symlink refused: '+relative(top,full));
   if(st.isDirectory()){walk(full);continue;}
   if(!st.isFile())throw Error('special file refused: '+relative(top,full));
   const bytes=readFileSync(full);out.push({path:relative(top,full).split(sep).join('/'),sha256:sha(bytes),bytes:bytes.byteLength});
  }
 })(top);
 return out;
}

// Describe a package from real files (used by packaging and the future Engine SDK).
export function describePackage({dir,id,version,entry,levels,include=()=>true}){
 const files=scanDirectory(dir).filter(f=>include(f.path));
 return validatePackage({schemaVersion:1,id,version,entry,files,levels});
}

export function buildCleanPackage({sourceDir,manifest,outRoot}){
 const p=validatePackage(manifest);
 const target=resolve(outRoot,p.id,p.version);
 if(existsSync(target))throw Error('output revision already exists; immutable revisions are never overwritten');
 const source=new Map(scanDirectory(sourceDir).map(f=>[f.path,f]));
 const missing=[],mismatched=[];
 for(const f of p.files){const s=source.get(f.path);if(!s)missing.push(f.path);else if(s.sha256!==f.sha256||s.bytes!==f.bytes)mismatched.push(f.path);}
 const excludedFromSource=[...source.keys()].filter(x=>!p.files.some(f=>f.path===x));
 if(missing.length||mismatched.length)return Object.freeze({status:'BLOCKED',missing,mismatched,excludedFromSource,written:0});
 for(const f of p.files){const to=join(target,...f.path.split('/'));mkdirSync(dirname(to),{recursive:true});copyFileSync(join(sourceDir,...f.path.split('/')),to);}
 const output=scanDirectory(target),active=new Map(p.files.map(f=>[f.path,f]));
 const extras=output.filter(f=>!active.has(f.path)).map(f=>f.path);
 const badCopy=p.files.filter(f=>{const o=output.find(x=>x.path===f.path);return !o||o.sha256!==f.sha256||o.bytes!==f.bytes}).map(f=>f.path);
 const manifestPath=resolve(outRoot,p.id,p.version+'.manifest.json');
 writeFileSync(manifestPath,JSON.stringify(p,null,1)+'\n',{flag:'wx'});
 const clean=!extras.length&&!badCopy.length;
 return Object.freeze({status:clean?'CLEAN_OUTPUT':'BLOCKED',id:p.id,version:p.version,output:target,manifest:manifestPath,written:output.length,bytes:output.reduce((a,f)=>a+f.bytes,0),extras,badCopy,excludedFromSource,referenceScan:'NOT_EXECUTED',sourceModified:false,deleted:0});
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [cmd,a,b,c]=process.argv.slice(2);
 if(cmd==='scan'){console.log(JSON.stringify(scanDirectory(a),null,1));}
 else if(cmd==='build'){const r=buildCleanPackage({sourceDir:a,manifest:JSON.parse(readFileSync(b,'utf8')),outRoot:c});console.log(JSON.stringify(r,null,1));process.exitCode=r.status==='CLEAN_OUTPUT'?0:1;}
 else{console.error('usage: package-output.mjs scan <dir> | build <sourceDir> <manifest.json> <outRoot>');process.exitCode=2;}
}
