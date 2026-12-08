import {stages} from './stages.mjs';
import {masterStages} from './master-stages.mjs';
export const stageIds=Object.freeze(stages.map(s=>s.stageId));
export const dirs=['up','right','down','left'];
export function createEngine(id,bank='classic'){
 const stage=(bank==='master'?masterStages:stages).find(s=>s.stageId===id);if(!stage)throw Error('unknown stage');
 const {n,rocks,start,goal}=stage.definition,blocked=new Set(rocks),free=p=>Number.isInteger(p)&&p>=0&&p<n*n&&!blocked.has(p);
 function slide(p,d){if(!free(p)||!Number.isInteger(d)||d<0||d>3)return null;const [dr,dc]=[[-1,0],[0,1],[1,0],[0,-1]][d];let r=Math.floor(p/n),c=p%n,path=[];while(r+dr>=0&&r+dr<n&&c+dc>=0&&c+dc<n&&!blocked.has((r+dr)*n+c+dc)){r+=dr;c+=dc;path.push(r*n+c)}return {pos:r*n+c,path};}
 function step(p,d){if(p===goal)return null;const a=slide(p,d);return a?.path.length?a:null;}
 function reach(from){const seen=new Set([from]),q=[from];for(let k=0;k<q.length;k++)for(let d=0;d<4;d++){const a=step(q[k],d);if(a&&!seen.has(a.pos)){seen.add(a.pos);q.push(a.pos)}}return seen;}
 const reachable=reach(start); // tiny fixed graph, constructed once per stage
 function hint(p,level){if(p===goal)return 'وصلت إلى الملاذ.';const q=[{p,first:null}],seen=new Set([p]);for(let k=0;k<q.length;k++){for(let d=0;d<4;d++){const a=step(q[k].p,d);if(!a||seen.has(a.pos))continue;const first=q[k].first??{d,pos:a.pos};if(a.pos===goal){if(level===1)return 'ابحث عن نقطة توقف تتيح الاقتراب من البيت؛ المرور فوقه لا يكفي.';if(level===2)return `جرّب التفكير في نقطة توقف في اتجاه ${['الأعلى','اليمين','الأسفل','اليسار'][first.d]}.`;return `تأمل نقطة التوقف: الصف ${Math.floor(first.pos/n)+1}، العمود ${first.pos%n+1}.`;}seen.add(a.pos);q.push({p:a.pos,first});}}return 'لا يوجد مسار من نقطة التوقف الحالية؛ تراجع عن آخر انزلاق أو أعد المرحلة.';}
 return {stage,n,start,goal,free,slide,step,hint,reachable:p=>reachable.has(p),adjacent:(a,b)=>[0,1,2,3].some(d=>step(a,d)?.pos===b)};
}
