// RUSH R02: exact original collision/explicit exit semantics, parameterized by stage.
export const LIMIT=20000;
export const tile=(c,j)=>[c[0]+j*c[3],c[1]+j*(1-c[3])];
export const gate=(cars,gates)=>gates.map(g=>cars[g.car][cars[g.car][3]?0:1]===g.offset);
export function bounds(cars,i,gates){
 if(!Number.isInteger(i)||!cars[i])return null;
 const car=cars[i], occupied=new Uint8Array(36);
 for(let k=0;k<cars.length;k++)if(k!==i)for(let j=0;j<cars[k][2];j++){const [y,x]=tile(cars[k],j);occupied[y*6+x]=1;}
 const open=([y,x])=>y>=0&&x>=0&&y<6&&x<6&&!occupied[y*6+x];
 let left=0,right=0;while(open(tile(car,left-1)))left--;while(open(tile(car,car[2]+right)))right++;
 const corridor=i===0&&car[1]+car[2]+right===6;return {left,right,corridor,exit:corridor&&gate(cars,gates).every(Boolean)};
}
export function next(cars,i,n,gates){const b=bounds(cars,i,gates);if(!b||!Number.isInteger(n)||!n||n<b.left||n>b.right+(b.exit?1:0))return null;
 const a=cars.map(v=>v.slice()),v=a[i],won=b.exit&&n===b.right+1; if(won)n--;v[0]+=v[3]*n;v[1]+=(1-v[3])*n;return {cars:a,won};}
export function validateStage(s){if(!s||s.boardSize!==6||!Array.isArray(s.cars)||!s.cars.length||!Array.isArray(s.gates))return false;
 const seen=new Set();for(const c of s.cars){if(!Array.isArray(c)||c.length!==5||!c.slice(0,4).every(Number.isInteger)||![2,3].includes(c[2])||![0,1].includes(c[3])||!['red','teal','purple','gold'].includes(c[4]))return false;for(let j=0;j<c[2];j++){const[y,x]=tile(c,j);if(y<0||x<0||y>=6||x>=6||seen.has(y*6+x))return false;seen.add(y*6+x);}}
 const r=s.cars[0];if(r[0]!==2||r[2]!==2||r[3]!==0||r[4]!=='red'||s.cars.slice(1).some(c=>c[4]==='red'))return false;
 const marked=new Set();return s.gates.every(g=>g&&Number.isInteger(g.car)&&g.car>0&&g.car<s.cars.length&&!marked.has(g.car)&&marked.add(g.car)&&Number.isInteger(g.offset)&&g.offset>=0&&g.offset<=6-s.cars[g.car][2]);}
export function createRushEngine(stage){if(!validateStage(stage))throw Error('invalid stage');let cars=stage.cars.map(c=>c.slice()),journal=[],won=false;
 return {stage,bounds:i=>bounds(cars,i,stage.gates),gate:()=>gate(cars,stage.gates),get won(){return won},get moves(){return journal.length},snapshot:()=>({cars:cars.map(c=>c.slice()),journal:journal.map(a=>a.slice()),won}),
 move(i,n){if(won||journal.length>=LIMIT)return false;const t=next(cars,i,n,stage.gates);if(!t)return false;cars=t.cars;won=t.won;journal.push([i,n]);return true;},
 undo(){if(won||!journal.length)return false;const[i,n]=journal.at(-1),c=cars[i];c[0]-=c[3]*n;c[1]-=(1-c[3])*n;journal.pop();return true;},
 reset(){cars=stage.cars.map(c=>c.slice());journal=[];won=false;},
 restore(j){if(!Array.isArray(j)||j.length>LIMIT)return false;let cs=stage.cars.map(c=>c.slice()),w=false;for(const a of j){if(w||!Array.isArray(a)||a.length!==2)return false;const t=next(cs,a[0],a[1],stage.gates);if(!t)return false;cs=t.cars;w=t.won;}cars=cs;won=w;journal=j.map(a=>a.slice());return true;}
 };}
