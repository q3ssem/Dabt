// heats the stages of the rush from the sixth on: node tune.mjs <stage>
import {B,KIND,play} from './rush_bot.mjs';import * as S from '../games/cross/rush-sim.js';
const n=+process.argv[2],st=B[n-1],want=(n%5===1?92:88)-(n-6)*1.5-(n%5===0?6:0);
const hot=f=>({...st,flow:Math.round(st.flow*(1+f)/2),gap:+(st.gap/Math.sqrt(f)).toFixed(2),waves:st.waves.map(([t,a,k,g])=>[t,a,Math.round(k*f),+(g/Math.sqrt(f)).toFixed(2)]),rush:Math.round((st.rush||1)*(1+(f-1)*1.2))});
const rate=(q,k,N)=>{const r=S.rng(99+n);let w=0;for(let i=0;i<N;i++)if(play(q,KIND[k],r,st.seed).won)w++;return w/N*100};
let best=null;for(const f of [1.15,1.3,1.45,1.6,1.8,2]){const q=hot(f),o=rate(q,'ordinary',14);const g=rate(q,'good',8);if(g<62)break;if(!best||Math.abs(o-want)<Math.abs(best.o-want))best={f,o,g,q};if(o<want-8)break}
if(best){const{blind,...x}=best.q;console.log(JSON.stringify({n,f:best.f,o:Math.round(best.o),g:Math.round(best.g),want,st:{flow:x.flow,gap:x.gap,waves:x.waves,rush:x.rush}}))}else console.log(JSON.stringify({n,f:1}))
