// Diagnostic player-facing clues derived from the frozen rules, never from a solution witness.
import {IDS,project} from '../logic/rules.mjs';
export const cargoNames=['أ','ب','ج','د','هـ','و'];
export const ships=['ألف','باء','جيم','ألف','باء','جيم'];
export const cargoClues=Object.freeze([
 'موعد د بعد موعد أ بموعدين.', 'موعد ب بعد موعد هـ مباشرة.',
 'سفينتا ج و و مختلفتان.', 'د و و في المخزن نفسه.',
 'أ في المخزن الثاني.', 'هـ في المخزن الأول.',
 'ب و ج في مخزنين مختلفين.', 'ج قبل أ.'
]);
export const documentClues=Object.freeze(['أ قبل ب.','أ و ب في المخزن نفسه.','أ و ج على السفينة نفسها.','أ و هـ على السفينة نفسها.']);
export const shadowTargets=Object.freeze([
 {label:'المسقط العلوي (س،ص)',width:3,height:3,keys:['0,0','0,1','1,0','1,1','1,2','2,0','2,1']},
 {label:'المسقط الأمامي (س،ع)',width:3,height:2,keys:['0,0','0,1','1,0','1,1','2,1']},
 {label:'المسقط الجانبي (ص،ع)',width:3,height:2,keys:['0,0','0,1','1,0','1,1','2,0','2,1']}
]);
export const shadowClues=Object.freeze(['عشر قطع متصلة عبر الأوجه، لا الزوايا فقط.','الطبقة السفلى: ثلاث قطع، منها اثنتان في العمود الأول.','طابق المساقط الثلاثة.']);
export function projectionView(cells){return shadowTargets.map((p,i)=>{const current=new Set(project(cells)[i].split(';').filter(Boolean));return {...p,cells:Array.from({length:p.height*p.width},(_,k)=>{const key=`${k%p.width},${Math.floor(k/p.width)}`;return {key,target:p.keys.includes(key),current:current.has(key)};})};});}
export function takeAction(i,n){if(!Number.isInteger(i)||i<0||i>2||!Number.isInteger(n)||n<1||n>3)return null;return {type:'take',i,n};}
export function cargoAction(cargo,type,value){if(!Number.isInteger(cargo)||cargo<0||cargo>5||!['slot','warehouse'].includes(type)||!Number.isInteger(value)||value<0||value>(type==='slot'?5:2))return null;return {type,cargo,value};}
export const discovery=Object.freeze({[IDS[0]]:'قرص تدريب الحراس: شهادة لا تظهر إلا من ثلاث زوايا.',[IDS[1]]:'ظهرت علامة إذن الشحن، لا اسم المذنب.',[IDS[2]]:'إذن القبطان وشاهد وقت يناقض الرواية العامة؛ لم تُحسم الرواية بعد.'});
