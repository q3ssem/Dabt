const module={exports:{}};
(function(root){'use strict';
const tides=Object.freeze([3,4,6,7,5,4,3,5,7,8,6,4,2,4,6,7,5,3,4]);
const legs=[[[2,6,8,2,0],[2,2,7,4,0]],[[2,3,8,2,0],[2,5,8,4,1]],[[2,5,8,2,0],[2,4,8,2,0]],[[1,2,7,3,1],[1,2,8,4,0]],[[2,2,7,1,0],[1,6,6,3,0]]];const arrival=14,budget=13;
function evaluate(hour,route){if(!Number.isInteger(hour)||hour<0||hour>7||!Array.isArray(route)||route.length!==5||route.some(v=>v!==0&&v!==1))return null;let t=hour,fuel=0,beacons=0;const trace=route.map((j,i)=>{const [duration,lo,hi,cost,beacon]=legs[i][j];const start=t; t+=duration; fuel+=cost;beacons+=beacon;const readings=tides.slice(start,t+1);return {leg:i,start,end:t,readings,lo,hi,cost,beacon,safe:readings.length===duration+1&&readings.every(x=>x>=lo&&x<=hi)}});const checks=[trace.every(x=>x.safe),t===arrival,fuel<=budget,beacons===1];return {trace,arrival:t,fuel,beacons,checks,won:checks.every(Boolean)}}
const initial=()=>({version:'D8_R01',hour:null,route:Array(5).fill(null),submitted:false,hint:0});
function restore(raw){const s=initial();if(raw?.version!==s.version)return s;s.hour=Number.isInteger(raw.hour)&&raw.hour>=0&&raw.hour<=7?raw.hour:null;s.route=Array.from({length:5},(_,i)=>[0,1].includes(raw.route?.[i])?raw.route[i]:null);s.submitted=raw.submitted===true&&!!evaluate(s.hour,s.route);s.hint=Number.isInteger(raw.hint)?Math.max(0,Math.min(3,raw.hint)):0;return s}
function result(s){return s.submitted?evaluate(s.hour,s.route):null}
function reduce(s,a){s=restore(s);if(a.type==='reset')return initial();if(result(s)?.won)return s;if(a.type==='hour'&&Number.isInteger(a.value)&&a.value>=0&&a.value<=7){s.hour=a.value;s.submitted=false;}if(a.type==='route'&&Number.isInteger(a.index)&&a.index>=0&&a.index<5&&[0,1].includes(a.value)){s.route[a.index]=a.value;s.submitted=false;}if(a.type==='submit'&&evaluate(s.hour,s.route))s.submitted=true;if(a.type==='hint')s.hint=Math.min(3,s.hint+1);return s}
function hint(s){const e=evaluate(s.hour,s.route);if(s.hint===1)return 'ابدأ من ساعة الوصول ١٤ واعمل إلى الخلف: أي مجموع مدد يجعل ساعة الانطلاق ممكنة؟';if(s.hint===2)return 'لا يكفي عمق البداية؛ قارن كل قراءة حتى لحظة الوصول للممر التالي. الحد الأعلى مهم مثل الأدنى.';if(s.hint>=3){if(e&&!e.checks[0])return 'راجع أول ممر لا يتحمل إحدى قراءاته الزمنية، ثم أعد حساب الممرات التالية.';if(e&&!e.checks[1])return 'راجع مجموع مدد الرحلة قبل تعديل الوقود.';return 'قارن فرعي المنارة، واستبعد ما يستهلك أكثر من الوقود المتاح.'}return ''}
const api={tides,legs,arrival,budget,evaluate,initial,restore,result,reduce,hint};if(typeof module!=='undefined')module.exports=api;else root.Engine=api;
})(globalThis);

export default module.exports;
