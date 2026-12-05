// TITAN R04.19–R04.25 Node tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createI18n} from '../02_CORE/i18n.js';
import {normalizeText,textVariables} from '../02_CORE/text-settings.js';
import {safeLabel} from '../02_CORE/a11y.js';
import {createJourneyRegistry,validateJourney} from '../02_CORE/journey-registry.js';
import {createSettings,DEFAULT_SETTINGS,SETTINGS_KEY} from '../02_CORE/settings.js';
import {checksum} from '../02_CORE/save-guard.js';
import {tokensToCss} from '../11_MAINTENANCE/build-tokens.mjs';
import {lintPackageCss} from '../02_CORE/isolation.js';

const catalogs={ar:{'app.title':'مختبر العقل','app.count':'{n} لغزًا','pz_lock.clue1':{text:'الرقم الأول أكبر من الثالث',locked:true}},en:{'app.title':'Mind Lab','pz_lock.clue1':'The first digit is larger'}};
test('R04.19 Arabic first, English fallback, locked clues never substituted, direction switches',()=>{
 const seen=[],i=createI18n({catalogs,lang:'en',onMissing:x=>seen.push(x)});
 assert.equal(i.t('app.title'),'Mind Lab');assert.equal(i.dir,'ltr');
 assert.equal(i.t('pz_lock.clue1'),'الرقم الأول أكبر من الثالث');assert(seen.some(x=>x.locked));
 assert.equal(i.t('app.count',{n:12}),'١٢ لغزًا','Arabic fallback keeps Arabic digits');assert.equal(i.setLang('ar'),'rtl');assert.equal(i.t('app.count',{n:12}),'١٢ لغزًا');
 assert.equal(i.coverage('en').translated,1);assert.deepEqual(i.coverage('en').untranslated.sort(),['app.count','pz_lock.clue1']);
 assert.equal(i.t('app.missing'),'⟦app.missing⟧');assert.throws(()=>createI18n({catalogs:{en:{}}}));
});
test('R04.20 text settings are bounded and never letter-space Arabic',()=>{
 assert.deepEqual(normalizeText({scale:3,weight:900,lineHeight:0.2,wordSpacing:-1}),{scale:1.4,weight:700,lineHeight:1.4,wordSpacing:0});
 const v=textVariables({scale:1.25});assert.equal(v['--ml-font-size'],'20.0px');assert.equal(v['--ml-letter-spacing'],'0');
});
test('R04.21 accessible names cannot reveal a protected answer',()=>{
 assert.equal(safeLabel('الخانة الثالثة',['٧٣٩']).ok,true);assert.equal(safeLabel('الإجابة ٧٣٩',['٧٣٩']).ok,false);assert.equal(safeLabel('CODE 739',['739']).ok,false);assert.equal(safeLabel('الصندوقُ الذهبي',['الصندوق الذهبي']).ok,false);
});
test('R04.23 tokens.css is generated from tokens.json and text colours meet WCAG AA',()=>{
 const t=JSON.parse(readFileSync(new URL('../03_APPLICATION/ui/tokens.json',import.meta.url),'utf8'));
 assert.equal(readFileSync(new URL('../03_APPLICATION/ui/tokens.css',import.meta.url),'utf8'),tokensToCss(t));
 const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};
 const ratio=(a,b)=>{const [x,y]=[L(a),L(b)].sort((p,q)=>q-p);return (x+0.05)/(y+0.05)};
 for(const [fg,bg] of [['ink','paper'],['ink','surface'],['ink-muted','paper'],['ink-muted','surface'],['accent','surface'],['accent-ink','accent'],['danger','surface'],['success','surface']])assert(ratio(t.color[fg],t.color[bg])>=4.5,fg+' on '+bg+' '+ratio(t.color[fg],t.color[bg]).toFixed(2));
 assert.equal(lintPackageCss(readFileSync(new URL('../03_APPLICATION/ui/components.css',import.meta.url),'utf8')).pass,true);
});
const approved={schemaVersion:1,id:'harbor_trial',status:'APPROVED',title:'تجربة',chapters:[{id:'c1',stations:[{id:'s1',engine:'pz_pipes',lead:'rawaa',reward:'r1',unlock:{after:[]}},{id:'s2',engine:'pz_pipes',lead:'noha',reward:'r2',unlock:{after:['s1']}}]}]};
test('R04.24 journeys are data; unlock rules, rewards and engines are validated',()=>{
 const reg=createJourneyRegistry({engines:new Set(['pz_pipes']),characters:new Set(['rawaa','noha','ward'])});
 reg.register(approved);assert.deepEqual(reg.available('harbor_trial'),['s1']);assert.deepEqual(reg.available('harbor_trial',['s1']),['s2']);assert.equal(reg.next('harbor_trial','s1'),'s2');
 for(const bad of [j=>j.chapters[0].stations[1].unlock.after=['s9'],j=>j.chapters[0].stations[0].unlock.after=['s2'],j=>j.chapters[0].stations[1].reward='r1',j=>j.chapters[0].stations[0].engine='pz_unknown',j=>j.chapters[0].stations[0].lead='stranger']){const j=structuredClone(approved);bad(j);assert.throws(()=>validateJourney(j,{engines:new Set(['pz_pipes']),characters:new Set(['rawaa','noha'])}));}
});
test('R04.24 Atheran intake is registered on HOLD: validated, invisible and not playable',()=>{
 const athran=JSON.parse(readFileSync(new URL('../03_APPLICATION/content/journeys/athran.hold.json',import.meta.url),'utf8'));
 const ids=athran.chapters.flatMap(c=>c.stations.map(s=>s.id));
 assert.equal(ids.length,24);assert(!ids.includes('ml10_15'));assert(athran.chapters.flatMap(c=>c.stations).every(s=>s.engine===null&&s.lead===null&&s.dialogue===null));assert.equal(athran.title,null);
 const routes=JSON.parse(readFileSync(new URL('../03_APPLICATION/content/routes.json',import.meta.url),'utf8'));
 for(const id of ids)assert(JSON.stringify(routes).includes('"'+id+'"'),id);
 const reg=createJourneyRegistry();assert.equal(reg.register(athran).status,'HOLD');
 assert.deepEqual(reg.list(),[]);assert.deepEqual(reg.available('athran_side'),[]);assert.equal(reg.station('athran_side','ml10_01').status,'held');
 assert.equal(reg.engineering()[0].unboundStations,24);
});
function mem(){const m=new Map();return {m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}}
test('R04.25 settings: defaults, validated updates, v1 migration, scoped erase only with confirmation',()=>{
 const s=mem(),st=createSettings({storage:s});assert.equal(st.status(),'missing');assert.deepEqual(st.get(),JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
 assert.equal(st.update({lang:'fr'}).status,'invalid');assert.equal(st.update({sound:true,text:{scale:1.2}}).status,'ok');
 assert.equal(createSettings({storage:s}).get().text.scale,1.2);
 const old=mem();old.setItem(SETTINGS_KEY,JSON.stringify({schemaVersion:1,kind:'settings',version:1,checksum:checksum(JSON.stringify({muted:false,reduceMotion:true})),data:{muted:false,reduceMotion:true}}));
 const migrated=createSettings({storage:old});assert.equal(migrated.status(),'migrated');assert.equal(migrated.get().sound,true);assert.equal(migrated.get().motion,'reduce');
 s.setItem('mindlab6:progress','["pz_a"]');s.setItem('other-app','x');
 assert.equal(st.erase('progress','ERASE:progress').status,'refused');assert.equal(st.erase('settings','yes').status,'refused');
 const r=st.erase('settings','ERASE:settings');assert.equal(r.status,'erased');assert.deepEqual(r.removed,[SETTINGS_KEY]);
 assert.equal(s.getItem('mindlab6:progress'),'["pz_a"]');assert.equal(s.getItem('other-app'),'x');assert(r.backup.includes('mindlab6:settings'));
});
