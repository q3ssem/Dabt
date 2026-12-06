const module={exports:{}};
(function(root){'use strict';
const start=Object.freeze([4,9,3,6]), MAX=6, key='mindlab/D8_R01/pz_pvalve';
const initial=()=>({v:'D8_R01',rates:[0,0,0,0],submitted:false,hints:0});
const validRates=r=>Array.isArray(r)&&r.length===4&&r.every(x=>Number.isInteger(x)&&x>=0&&x<=MAX);
function forecast(r){if(!validRates(r))throw Error('invalid rates');return start.map((x,i)=>x+r[(i+3)%4]-r[i]);}
function checks(r){const [a,b,c,d]=forecast(r);return [a>=0&&b>=0&&c>=0&&d>=0&&Math.max(a,b,c,d)<=10,a===b+2,c===d+2,b===d+1,r.reduce((a,b)=>a+b,0)===12];}
const solved=r=>validRates(r)&&checks(r).every(Boolean);
const won=s=>s.submitted===true&&solved(s.rates);
function restore(raw){if(raw?.v!=='D8_R01'||!validRates(raw.rates))return initial();return {v:'D8_R01',rates:raw.rates.slice(),submitted:raw.submitted===true&&solved(raw.rates),hints:Number.isInteger(raw.hints)?Math.max(0,Math.min(3,raw.hints)):0};}
function step(s,a){s=restore(s);if(a.type==='reset')return initial();if(won(s))return s;
 if(a.type==='turn'&&Number.isInteger(a.i)&&a.i>=0&&a.i<4&&[1,-1].includes(a.delta)){s.rates[a.i]=(s.rates[a.i]+a.delta+MAX+1)%(MAX+1);s.submitted=false;}
 if(a.type==='submit')s.submitted=solved(s.rates);
 if(a.type==='hint')s.hints=Math.min(3,s.hints+1);return s;}
function hint(s){const c=checks(s.rates);if(solved(s.rates))return 'الضبط مكتمل. اختبر ضغط المضخة.';if(s.hints===1)return 'ابدأ باستنتاج مناسيب الخزانات من العلاقات ومجموع الماء، قبل تحريك الصمامات.';if(s.hints===2)return 'إذا كان د = س، فب = س + ١. عبّر عن أ وج بالطريقة نفسها، ثم استخدم المجموع ٢٢.';return !c[0]?'منسوب خارج سعة الخزان: راقب فرق التدفق الداخل والخارج.':!c[4]?'قد تتغير التدفقات كلها بمقدار واحد دون تغيير المناسيب؛ استخدم مجموع التدفق ١٢ لكسر هذا الاحتمال.':'في كل خزان: المنسوب المتوقع = المنسوب الأصلي + الداخل − الخارج. ابدأ بربط التدفقين عند الخزان أ.';}
const api={start,MAX,key,initial,validRates,forecast,checks,solved,won,restore,step,hint};if(typeof module!=='undefined')module.exports=api;else root.D8=api;
})(typeof window!=='undefined'?window:globalThis);

export default module.exports;
