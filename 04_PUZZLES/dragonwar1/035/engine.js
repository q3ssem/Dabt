import {makeEngine,integer} from './core.js';
export const LEVEL={id:'pz_pclock',version:'ASTRA_II_R03',levelId:'coupled-gears',start:[6,8,8],gears:[[1,0,2],[2,1,0],[0,3,1]]};
export const mod=x=>(x%12+12)%12;
export function createEngine(l=LEVEL){return makeEngine(l,()=>({hands:[...l.start],turns:[0,0,0],submitted:false}),(s,a)=>{if(a?.type==='turn'&&integer(a.gear,0,2)&&(a.dir===1||a.dir===-1))return {hands:s.hands.map((x,i)=>mod(x+a.dir*l.gears[a.gear][i])),turns:s.turns.map((v,i)=>i===a.gear?mod(v+a.dir):v),submitted:false};if(a?.type==='bell')return {...s,submitted:true};return null},s=>s.submitted&&s.hands.every(x=>x===0),()=> 'كل ترس يغيّر ساعتين. دوّن أثر خطوة واحدة لكل ترس، ثم اجمع الأثر للوصول إلى ١٢.');}
