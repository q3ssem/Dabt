(function(root){
  'use strict';
  const rings=Object.freeze([2,4,3,3,1,4,2,2,4,1,3,2,4,1,1,3,4,2,3,1,2]);
  const samples=Object.freeze([[1,4,2,2,4,1],[1,1,3,4,2,3]].map(Object.freeze));
  const size=samples[0].length, last=rings.length-size;
  function legal(n){return Number.isInteger(n)&&n>=0&&n<=last;}
  function matching(sample,pos){return samples[sample]?.length===size&&legal(pos)&&samples[sample].every((x,i)=>x===rings[pos+i]);}
  function restore(raw){
    const confirmed=[null,null];
    if(raw?.v===1&&Array.isArray(raw.confirmed)) for(let i=0;i<2;i++) if(matching(i,raw.confirmed[i])) confirmed[i]=raw.confirmed[i];
    const idx=raw?.sample===1?1:0;
    const positions=[0,0].map((_,i)=>confirmed[i]??(legal(raw?.positions?.[i])?raw.positions[i]:0));
    return {v:1,sample:idx,positions,confirmed};
  }
  function won(s){return samples.every((_,i)=>matching(i,s.confirmed[i]));}
  function check(s){const i=s.sample;if(!matching(i,s.positions[i]))return false;s.confirmed[i]=s.positions[i];return true;}
  const api={rings,samples,size,last,legal,matching,restore,check,won};
  if(typeof module!=='undefined')module.exports=api;else root.TreeRings=api;
})(typeof window!=='undefined'?window:globalThis);
