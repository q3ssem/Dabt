// G03 presentation only: no engine registration, station unlock, save or reward writes.
import {publicItems} from './navigation.js';
const tones=new Set(['sea','stone','earth','ink']);
const assetPath=/^\.\/assets\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(?:png|webp|avif|jpg|jpeg)$/;
export function validatePresentation(data,catalog){
 if(data?.schemaVersion!==1||!Array.isArray(data.chapters))throw Error('presentation schema');
 const expected=new Set([...catalog.campaign,...catalog.sideJourneys].map(c=>c.id));
 const found=new Set();
 for(const c of data.chapters){
  if(!expected.has(c.id)||found.has(c.id)||!tones.has(c.tone)||!['pending','approved'].includes(c.status))throw Error('chapter presentation');
  if(c.status==='approved'&&(!assetPath.test(c.asset??'')))throw Error('approved cover requires local asset');
  if(c.status==='pending'&&c.asset!==null)throw Error('pending cover cannot be published');
  found.add(c.id);
 }
 if(found.size!==expected.size)throw Error('incomplete presentation');
 return data;
}
export function chapterPresentation(data,id){
 const c=data?.chapters?.find(c=>c.id===id);
 return {tone:tones.has(c?.tone)?c.tone:'stone',asset:c?.status==='approved'&&assetPath.test(c.asset??'')?c.asset:null};
}
export function chapterParent(catalog,id){
 return catalog.sideJourneys.some(c=>c.id===id)?'side':'campaign';
}
// This is a read projection of already recorded library achievements, not a station receipt.
export function libraryProgress(catalog,ids){
 const publicPuzzles=catalog.sections.flatMap(s=>publicItems(catalog,s));
 const completed=new Set(Array.isArray(ids)?ids:[]);
 return {total:publicPuzzles.length,completed:publicPuzzles.filter(p=>completed.has(p.id))};
}
