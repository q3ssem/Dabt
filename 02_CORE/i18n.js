// R04.19 — language engine (TITAN). Arabic is the primary language, English the first
// additional one. Central keys, RTL/LTR, fallback to Arabic, and "locked" keys: puzzle clues
// and solution-bearing text are never machine-substituted; without an approved translation
// they fall back to Arabic and are reported, so a clue's meaning cannot drift.
export const LANGS=Object.freeze({ar:{dir:'rtl',name:'العربية',digits:'arab'},en:{dir:'ltr',name:'English',digits:'latn'}});
const need=(ok,m)=>{if(!ok)throw Error(m)};
const KEY=/^[a-z0-9_]+(?:\.[a-z0-9_]+){1,5}$/;
export function createI18n({catalogs,lang='ar',onMissing=()=>{}}){
 need(catalogs?.ar&&typeof catalogs.ar==='object','Arabic catalog required');
 for(const [code,cat] of Object.entries(catalogs)){need(LANGS[code],'unsupported language '+code);for(const k of Object.keys(cat))need(KEY.test(k),'invalid key '+k);}
 const locked=new Set(Object.entries(catalogs.ar).filter(([,v])=>typeof v==='object'&&v.locked).map(([k])=>k));
 let current=LANGS[lang]?lang:'ar';const missing=new Set();
 const text=v=>typeof v==='object'&&v!==null?v.text:v;
 function t(key,params={}){
  need(KEY.test(key),'invalid key');
  let v=catalogs[current]?.[key],used=current;
  if(v===undefined||locked.has(key)&&!(typeof v==='object'&&v.approved===true)&&current!=='ar'){if(current!=='ar'){missing.add(current+':'+key);onMissing({lang:current,key,locked:locked.has(key)})}v=catalogs.ar[key];used='ar';}
  if(v===undefined){missing.add('ar:'+key);onMissing({lang:'ar',key});return '⟦'+key+'⟧';}
  return String(text(v)).replace(/\{(\w+)\}/g,(m,n)=>Object.hasOwn(params,n)?format(params[n],used):m);
 }
 function format(x,l){return typeof x==='number'?new Intl.NumberFormat(l==='ar'?'ar-SA':'en',{useGrouping:false,numberingSystem:LANGS[l].digits}).format(x):String(x)}
 return Object.freeze({t,get lang(){return current},get dir(){return LANGS[current].dir},
  // Switching language changes presentation only: no player state is read or written.
  setLang(l){need(LANGS[l],'unsupported language');current=l;return LANGS[l].dir},
  apply(doc){doc.documentElement.lang=current;doc.documentElement.dir=LANGS[current].dir;},
  missing:()=>[...missing].sort(),
  coverage(l){const keys=Object.keys(catalogs.ar),have=keys.filter(k=>catalogs[l]?.[k]!==undefined&&(!locked.has(k)||catalogs[l][k]?.approved===true));return {lang:l,total:keys.length,translated:have.length,locked:locked.size,untranslated:keys.filter(k=>!have.includes(k))}}
 });
}
