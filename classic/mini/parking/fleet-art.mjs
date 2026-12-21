// Appearance only. The stage continues to own the order, length and collision geometry.
export function fleetArt(cars){
 const appearances=new Map();
 return cars.map(([, , length, , color])=>{
   const base=color+'_'+(length===3?'long':'short');
   if(base!=='purple_short' && base!=='gold_short')return base;
   const index=appearances.get(base)??0;
   appearances.set(base,index+1);
   const variant=index%3;
   return variant===0?base:base+'_'+variant;
 });
}
