// MINDLAB VI — G5 LIQUID EXPERIENCE: runtime assembly of the approved art (MASTER DESIGN SYSTEM R05,
// W01 R03 PURE COGNITIVE IDENTITY, W02–W05). Every image here is an approved file, byte-verified against
// MASTER_ASSET_MANIFEST_W01_W05 (sha256); nothing is drawn in code as a stand-in for final art. Text,
// numbers and buttons stay live Arabic RTL (no text burnt into art). Counts come from the shipped
// registries, never from the art. No player data is read or written here.
const ART=new URL('./art/g5/',import.meta.url).href;
const HERO=new URL('../../05_G5_ART/w01/',import.meta.url).href;
export const art=name=>ART+name+'.webp';

// W01 R03: transparent cognitive symbol. Variant chosen by the browser from the rendered CSS width x DPR;
// only the reference-device variant (768 for 248 CSS px at DPR 3) ships in the boot generation, the
// others are fetched only on devices that ask for them.
export function heroSymbol(doc){
 const img=doc.createElement('img');img.className='g5-hero-symbol';img.alt='';img.decoding='async';img.width=248;img.height=248;
 img.setAttribute('fetchpriority','high');img.draggable=false;
 // sizes before srcset: WebKit starts a fetch as soon as srcset is set, with the default 100vw slot.
 img.sizes='248px';
 img.srcset=[HERO+'W01_HERO_C_RUNTIME_512_R03.webp 512w',ART+'W01_HERO_C_RUNTIME_768_R03.webp 768w',HERO+'W01_HERO_C_RUNTIME_1024_R03.webp 1024w',HERO+'W01_HERO_C_RUNTIME_1536_R03.webp 1536w'].join(', ');
 img.src=ART+'W01_HERO_C_RUNTIME_768_R03.webp';
 return img;
}
// W01 pill frame (Normal / Pressed / Selected / Disabled art) with a live Arabic label.
export function pill(doc,label,onPress,{selected=false}={}){
 const b=doc.createElement('button');b.type='button';b.className='g5-pill';b.textContent=label;
 if(selected)b.dataset.selected='true';b.addEventListener('click',onPress);return b;
}
// W02 world atlas. Counts are passed in by the caller from the registries.
export const WORLDS=[
 {id:'library',title:'مكتبة الألغاز',emblem:'W02_EMBLEM_PUZZLE_STAR',illus:'W02_WORLD_ILLUS_PUZZLE_LIBRARY'},
 {id:'neuro',title:'الألعاب الجديدة · \u2066NEUROGENESIS\u2069',emblem:'W02_EMBLEM_NEURO_BUTTERFLY',illus:'W02_WORLD_ILLUS_NEUROGENESIS'},
 {id:'classic',title:'ألعاب العقل الكلاسيكية',emblem:'W02_EMBLEM_CLASSIC_ASTROLABE',illus:'W02_WORLD_ILLUS_CLASSIC_BRAIN'},
 {id:'seas',title:'البحار السبعة',emblem:'W02_EMBLEM_SEVEN_SEAS_ANCHOR',illus:'W02_WORLD_ILLUS_SEVEN_SEAS'},
 {id:'athran',title:'أسرار أَثْرَان',emblem:'W02_EMBLEM_ATHRAN_CRYSTAL',illus:'W02_WORLD_ILLUS_ATHRAN_SECRETS'}
];
export function worldCard(doc,world,{detail,onPress,held=false}){
 const b=doc.createElement('button');b.type='button';b.className='g5-world';b.dataset.world=world.id;if(held)b.dataset.held='true';
 const pic=doc.createElement('img');pic.className='g5-world-illus';pic.alt='';pic.loading='lazy';pic.decoding='async';pic.width=600;pic.height=338;pic.src=art(world.illus);pic.draggable=false;
 const badge=doc.createElement('span');badge.className='g5-world-emblem';badge.setAttribute('aria-hidden','true');
 const em=doc.createElement('img');em.alt='';em.decoding='async';em.width=128;em.height=128;em.src=art(world.emblem);em.draggable=false;badge.append(em);
 const text=doc.createElement('span');text.className='g5-world-copy';
 const t=doc.createElement('strong');t.textContent=world.title;const d=doc.createElement('small');d.textContent=detail;d.dataset.worldDetail='1';text.append(t,d);
 b.append(pic,badge,text);b.addEventListener('click',onPress);return b;
}
// W05 ambient canvas, one of the four approved washes per library family (never a frame around the board).
const AMBIENT={stage_logic:'W05_BG_IVORY_PARCHMENT',logic:'W05_BG_IVORY_PARCHMENT',stage_movement:'W05_BG_TEAL_WATER_WASH',movement:'W05_BG_TEAL_WATER_WASH',pirate:'W05_BG_TEAL_WATER_WASH',
 stage_engineering:'W05_BG_CRYSTAL_CREAM',palace:'W05_BG_CRYSTAL_CREAM',stage_spatial:'W05_BG_SAGE_MIST',wreck:'W05_BG_SAGE_MIST',atheran:'W05_BG_SAGE_MIST',first_trace:'W05_BG_IVORY_PARCHMENT'};
export const ambientFor=sectionId=>AMBIENT[sectionId]??'W05_BG_IVORY_PARCHMENT';
// Small approved icons used beside live labels.
export function icon(doc,name,cls='g5-icon'){const i=doc.createElement('img');i.className=cls;i.alt='';i.decoding='async';i.src=art(name);i.draggable=false;i.setAttribute('aria-hidden','true');return i}
