export function createEngine(L){
 const clone=s=>structuredClone(s); const valid=i=>Number.isInteger(i)&&i>=0&&i<L.width*L.height;
 const neighbor=(a,b)=>Math.abs(a%L.width-b%L.width)+Math.abs(Math.floor(a/L.width)-Math.floor(b/L.width))===1;
const initial=()=>({board:clone(L.start),selected:null});
 const edges=(tile)=>{const [id,r]=tile;return Array.from({length:4},(_,d)=>L.edges[id][(d-r+4)%4]);};
 function faults(s){let n=0;for(let i=0;i<9;i++){const e=edges(s.board[i]),r=Math.floor(i/3),c=i%3;for(let d=0;d<4;d++){const border=[r===0,c===2,r===2,c===0][d];if((e[d]==='B')!==border)n++;}if(c<2&&e[1]!==edges(s.board[i+1])[3])n++;if(r<2&&e[2]!==edges(s.board[i+3])[0])n++;}return n;}
 const won=s=>s.board[0][0]===0&&s.board[0][1]===0&&faults(s)===0;
 function act(s,a){if(won(s)||!Number.isInteger(a)||a<1||a>8)return {ok:false,msg:'قطعة البوصلة ثابتة؛ اختر شظية أخرى.'};const next=clone(s);if(s.selected===null){next.selected=a;return {ok:true,state:next};}if(s.selected===a)next.board[a][1]=(next.board[a][1]+1)%4;else [next.board[a],next.board[s.selected]]=[next.board[s.selected],next.board[a]];next.selected=null;return {ok:true,state:next,msg:faults(next)?'بعض الحواف لم تتطابق بعد.':''};}
 const hint=s=>s.selected===null?'ثبّت حدود الرقعة أولًا: الحافة المغلقة لا تصلح في الداخل.':'قارن رمزي الحافتين المتقابلتين؛ دوران القطعة يغيّر مواضعهما.';
 return {initial,won,act,hint,edges,faults};
}