const plain=s=>s!==null&&typeof s==='object'&&!Array.isArray(s)&&Object.getPrototypeOf(s)===Object.prototype;
const own=(o,k)=>Object.hasOwn(o,k);
const pairwise=(a,f)=>{for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(f(a[i],a[j]))return true;return false};
export function makeRules(d){
 const id=d.stationId, bad=(message)=>({ok:false,message}), good=state=>({ok:true,state});
 const map=xs=>Object.fromEntries(xs.map(x=>[x.id,x]));
 const tasks=map(d.tasks||[]),groups=map(d.groups||[]),docs=map(d.records||[]),edges=Object.fromEntries((d.edges||[]).map(e=>[e.from+e.to,e.capacity]));
 function roots(k,claim,seen=[]){const r=docs[k];if(!own(docs,k)||r.claim!==claim||seen.includes(k)||r.day<d.claims[claim].earliestDay)return null;if(r.root!==null)return r.refs.length?null:new Set([r.root]);if(!r.refs.length)return null;const out=new Set();for(const p of r.refs){if(!own(docs,p)||docs[p].day>=r.day)return null;const sub=roots(p,claim,[...seen,k]);if(!sub)return null;for(const x of sub)out.add(x)}return out}
 function error(s){if(!plain(s))return 'بيانات غير صالحة';
 if(id==='ml10_07'){
 for(const [k,v] of Object.entries(s)){if(!own(tasks,k)||!Number.isInteger(v))return 'عمل أو وقت غير صالح';const t=tasks[k];if(v<0||v+t.duration>d.horizon||('fixedStart'in t&&v!==t.fixedStart)||('fixedEnd'in t&&v+t.duration!==t.fixedEnd))return 'الوقت خارج نافذة العمل: '+t.label;}
 if(pairwise(Object.keys(s),(a,b)=>tasks[a].resources.some(r=>tasks[b].resources.includes(r))&&s[a]<s[b]+tasks[b].duration&&s[b]<s[a]+tasks[a].duration))return 'مورد مشترك مستخدم في وقت متداخل.';
 for(const c of d.clues)if(own(s,c.a)&&own(s,c.b)&&(s[c.b]-s[c.a]<c.minStartDelta||s[c.b]-s[c.a]>c.maxStartDelta))return c.text;
 }else if(id==='ml10_08'){
 const use={},shelter={};for(const [k,p] of Object.entries(s)){if(!own(groups,k)||!Array.isArray(p)||!p.length||p.some(n=>typeof n!=='string'||!own(d.nodes,n))||p[0]!==groups[k].origin||new Set(p).size!==p.length)return 'مسار غير صالح';const g=groups[k],end=p.at(-1);for(let i=1;i<p.length;i++){const edge=p[i-1]+p[i];if(own(d.shelters,p[i-1])||!own(edges,edge))return 'لا يوجد ممر بهذا الاتجاه';use[edge]=(use[edge]||0)+g.size;if(use[edge]>edges[edge])return 'سعة الممر لا تكفي: '+edge;}
 if(own(d.shelters,end)){if(!g.allowedShelters.includes(end))return 'هذا المأوى غير مناسب للمجموعة';shelter[end]=(shelter[end]||0)+g.size;if(shelter[end]>d.shelters[end])return 'تجاوز سعة المأوى '+end;}}
 }else if(id==='ml10_09'){
 for(const [claim,p] of Object.entries(s)){if(!own(d.claims,claim)||!Array.isArray(p)||p.length>2||new Set(p).size!==p.length)return 'اختيار غير صالح';const seen=new Set();for(const k of p){if(typeof k!=='string'||!own(docs,k)||!docs[k].selectable)return 'الوثيقة غير قابلة للاختيار';const r=roots(k,claim);if(!r)return 'تاريخ أو إحالة غير صالحة: '+k;if([...r].some(x=>seen.has(x)))return 'تشترك الوثيقتان في أصل واحد';for(const x of r)seen.add(x)}}
 }else return 'محطة مجهولة';return null}
 function isSolved(s){if(error(s))return false;if(id==='ml10_07')return Object.keys(s).length===d.tasks.length;if(id==='ml10_08')return d.groups.every(g=>own(s,g.id)&&own(d.shelters,s[g.id].at(-1)));return Object.keys(d.claims).every(c=>s[c]?.length===2)}
 function move(s,a){if(!plain(a))return bad('حركة غير صالحة');const n=structuredClone(s);if(a.type==='reset')return good({});
 if(id==='ml10_07'&&a.type==='place'&&typeof a.id==='string'&&own(tasks,a.id)&&Number.isInteger(a.start))n[a.id]=a.start;
 else if(id==='ml10_08'&&a.type==='step'&&typeof a.id==='string'&&own(groups,a.id)&&typeof a.node==='string'&&own(d.nodes,a.node)) {const p=n[a.id]||[groups[a.id].origin];if(a.node===p[0])delete n[a.id];else if(p.includes(a.node))n[a.id]=p.slice(0,p.indexOf(a.node)+1);else n[a.id]=[...p,a.node]}
 else if(id==='ml10_09'&&a.type==='toggle'&&typeof a.id==='string'&&own(docs,a.id)&&docs[a.id].selectable){const c=docs[a.id].claim,p=n[c]||[];n[c]=p.includes(a.id)?p.filter(x=>x!==a.id):[...p,a.id];if(!n[c].length)delete n[c];}
 else if(a.type==='remove'&&typeof a.id==='string'&&own(n,a.id))delete n[a.id];else return bad('حركة غير معروفة');const e=error(n);return e?bad(e):good(n)}
 function hint(s){if(id==='ml10_07'){const c=d.clues.find(c=>own(s,c.a)!==own(s,c.b))||d.clues.find(c=>!own(s,c.a)&&!own(s,c.b));return c?.text||'راجع مدد الأعمال ونوافذ الوقت.'}if(id==='ml10_08'){const g=d.groups.filter(g=>!s[g.id]||!own(d.shelters,s[g.id].at(-1))).sort((a,b)=>b.size-a.size)[0];return g?`ابدأ بالمجموعة ${g.id} (${g.size} أشخاص)، وقارن سعات الممرات والملاجئ المسموحة.`:'راجع المسارات وسعاتها.'}const c=Object.keys(d.claims).find(c=>(s[c]||[]).length<2);return c?`تتبّع الإحالات إلى الجذور في الادعاء ${c}، وتحقق من ترتيب الأيام.`:'راجع استقلال الجذور.'}
 return Object.freeze({validateState:s=>error(s)===null,isSolved,move,hint});
}
