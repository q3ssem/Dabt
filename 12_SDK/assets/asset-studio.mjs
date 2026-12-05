// R04.39 — Design & Asset Studio core (TITAN). Reads real image headers (PNG/JPEG/WebP/SVG),
// checks each engine's declared needs (asset-requirements.json), size budgets, transparency,
// provenance and final-art status, and compares two versions of an asset set.
// Programmatic SVG or placeholder art is never counted as final hand-drawn art.
import {readFileSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {scanDirectory} from '../../11_MAINTENANCE/package-output.mjs';

export {imageInfo} from './image-info.js';
import {imageInfo} from './image-info.js';
// requirements: {assets:[{path, role, minWidth, minHeight, alpha, maxBytes, final:true|false}], provenance:{path:{source, final}}}
export function auditAssets(dir,requirements){
 const files=new Map(scanDirectory(dir).map(f=>[f.path,f])),out=[],problems=[];
 for(const r of requirements.assets){
  const f=files.get(r.path);if(!f){problems.push({path:r.path,issue:'missing'});continue}
  const info=imageInfo(readFileSync(join(dir,...r.path.split('/'))));const p=requirements.provenance?.[r.path]??{};
  const row={path:r.path,role:r.role,bytes:f.bytes,sha256:f.sha256,...info,source:p.source??'unrecorded',final:p.final===true&&p.source==='hand-drawn'};
  if(info.format==='unknown')problems.push({path:r.path,issue:'not an image'});
  if(r.minWidth&&info.width&&info.width<r.minWidth||r.minHeight&&info.height&&info.height<r.minHeight)problems.push({path:r.path,issue:`too small ${info.width}x${info.height}`});
  if(r.alpha===true&&!info.alpha)problems.push({path:r.path,issue:'transparency required'});
  if(r.maxBytes&&f.bytes>r.maxBytes)problems.push({path:r.path,issue:`over budget ${f.bytes}>${r.maxBytes}`});
  if(r.final&&!row.final)problems.push({path:r.path,issue:'final hand-drawn art required; current asset is '+(p.source??'unrecorded')});
  out.push(row);
 }
 const declared=new Set(requirements.assets.map(a=>a.path));
 const extra=[...files.keys()].filter(p=>/\.(png|jpe?g|webp|svg)$/i.test(p)&&!declared.has(p));
 return {pass:problems.length===0,assets:out,problems,undeclared:extra};
}
export function compareAssetSets(before,after){
 const a=new Map(before.map(x=>[x.path,x])),b=new Map(after.map(x=>[x.path,x]));
 return {added:[...b.keys()].filter(k=>!a.has(k)),removed:[...a.keys()].filter(k=>!b.has(k)),changed:[...b.keys()].filter(k=>a.has(k)&&a.get(k).sha256!==b.get(k).sha256).map(k=>({path:k,from:[a.get(k).width,a.get(k).height,a.get(k).bytes],to:[b.get(k).width,b.get(k).height,b.get(k).bytes]}))};
}
// Survey of a whole tree (real content): formats, dimensions, transparency, large files.
export function surveyImages(root){
 const rows=scanDirectory(root).filter(f=>/\.(png|jpe?g|webp|svg)$/i.test(f.path)).map(f=>({...f,...imageInfo(readFileSync(join(root,...f.path.split('/'))))}));
 const by=k=>rows.reduce((m,r)=>(m[r[k]]=(m[r[k]]??0)+1,m),{});
 return {images:rows.length,bytes:rows.reduce((a,r)=>a+r.bytes,0),formats:by('format'),withAlpha:rows.filter(r=>r.alpha).length,unreadable:rows.filter(r=>r.format==='unknown'||r.width==null&&!r.vector).map(r=>r.path),over1MB:rows.filter(r=>r.bytes>1048576).length,largest:rows.sort((x,y)=>y.bytes-x.bytes).slice(0,10).map(r=>({path:r.path,bytes:r.bytes,size:[r.width,r.height]}))};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const [cmd,dir]=process.argv.slice(2);if(cmd==='survey')console.log(JSON.stringify(surveyImages(dir),null,1));}
