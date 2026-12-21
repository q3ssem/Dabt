// Pure play model. Bank positions are bits, not screen coordinates; RTL never
// changes left/right or affects validity. The bank without the pilot must be safe.
export const names={wolf:'الذئب',sheep:'الخروف',grass:'العشب',cat:'القط',mouse:'الفأر',cheese:'الجبن',dog:'الكلب',hen:'الدجاجة',corn:'الذرة',fox:'الثعلب'};
export const initial=()=>({right:0,side:0});
const numBits=n=>{let count=0;while(n){n&=n-1;count++;}return count;};
export const finished=(level,s)=>s.side===1 && s.right===(1<<level.items.length)-1;
export function departure(level,s,load){
 const all=(1<<level.items.length)-1;
 if(finished(level,s))return {error:'completed'};
 if(!Number.isInteger(load)||load<0||load>all)return {error:'invalid'};
 const present=s.side?s.right:all^s.right;
 if(load&~present)return {error:'otherBank'};
 if(numBits(load)>level.capacity)return {error:'capacity'};
 const remaining=present&~load;
 const pair=level.conflicts.find(([a,b])=>(remaining&(1<<a))&&(remaining&(1<<b)));
 return pair?{error:'unsafe',pair}:{state:{side:1-s.side,right:s.right^load}};
}
export function createRiver(stage,save=null){
 let moves=[],state=initial(),selected=[];
 const snapshot=()=>({v:1,stage:stage.id,crossings:[...moves],selected:[...selected]});
 const own=i=>Number.isInteger(i)&&i>=0&&i<stage.items.length&&((state.right>>i)&1)===state.side;
 const recompute=()=>{state=initial();for(const mask of moves)state=departure(stage,state,mask).state;};
 if(save?.v===1&&save.stage===stage.id&&Array.isArray(save.crossings)&&save.crossings.length<=10000&&Array.isArray(save.selected)){
   let proposed=initial(),good=true;
   for(const mask of save.crossings){const {state:next}=departure(stage,proposed,mask);if(!next){good=false;break;}proposed=next;}
   if(good){state=proposed;const picks=save.selected;
     if(picks.length<=stage.capacity&&new Set(picks).size===picks.length&&picks.every(own)&&(!finished(stage,state)||!picks.length)){moves=save.crossings.slice();selected=picks.slice();}
     else state=initial();}
 }
 return {
   view:()=>({...state,selected:[...selected],trips:moves.length,won:finished(stage,state)}),snapshot,
   pick(i){if(finished(stage,state))return {error:'completed'};if(!own(i))return {error:'otherBank'};
     if(selected.includes(i))selected=selected.filter(j=>j!==i);
     else if(selected.length>=stage.capacity)return {error:'capacity'};
     else selected=[...selected,i];return {ok:true};},
   sail(){const cargo=selected.reduce((m,i)=>m|(1<<i),0),r=departure(stage,state,cargo);if(!r.state)return r;
     moves.push(cargo);state=r.state;selected=[];return {ok:true,cargo,won:finished(stage,state)};},
   undo(){if(selected.length){selected=selected.slice(0,-1);return true;}if(!moves.length)return false;moves.pop();recompute();return true;},
   reset(){moves=[];selected=[];state=initial();}
 };
}
