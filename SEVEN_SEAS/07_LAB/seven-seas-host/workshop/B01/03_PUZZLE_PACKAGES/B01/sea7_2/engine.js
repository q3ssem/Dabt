// Two independent optical rays; three-state mirrors: clear, /, backslash.
export const size=6;
export const tiles=[[0,1],[3,1],[3,4],[5,4],[5,2],[2,2],[2,5],[0,5],[1,1],[2,4],[3,2],[4,2]];
export const sources=[[0,-1,0,1],[5,-1,0,1]], targets=[[5,6],[0,6]];
export const initial=()=>({rot:[1,0,1,0,2,0,2,0,2,1,1,2],shutter:0});
export function trace(s,index){let [r,c,dr,dc]=sources[index];const path=[[r,c]],seen=new Set(),used=[];for(let k=0;k<145;k++){r+=dr;c+=dc;path.push([r,c]);if(r<0||r>=6||c<0||c>=6)return {hit:r===targets[index][0]&&c===targets[index][1],path,used};const key=`${r},${c},${dr},${dc}`;if(seen.has(key))return {hit:false,path,used,loop:true};seen.add(key);if(r===3&&c===3&&!s.shutter)return {hit:false,path,used,blocked:true};const j=tiles.findIndex(([a,b])=>a===r&&b===c);if(j>=0&&s.rot[j]){used.push(j);[dr,dc]=s.rot[j]===1?[-dc,-dr]:[dc,dr];}}return {hit:false,path,used};}
export const valid=s=>s&&Array.isArray(s.rot)&&s.rot.length===tiles.length&&s.rot.every(i=>[0,1,2].includes(i))&&[0,1].includes(s.shutter);
export const won=s=>{const a=trace(s,0),b=trace(s,1);return a.hit&&b.hit&&new Set([...a.used,...b.used]).size===8&&s.rot.filter(Boolean).length===8;};
export function step(s,a){if(!valid(s))return null;if(a==='shutter')return {...s,shutter:1-s.shutter};if(!Number.isInteger(a)||a<0||a>=tiles.length)return null;const rot=s.rot.slice();rot[a]=(rot[a]+1)%3;return {...s,rot};}
export function hint(s){const a=trace(s,0),b=trace(s,1);if(!s.shutter)return 'ارفع الحاجز المعدني في منتصف المجرى، ثم تابع الشعاعين.';if(!a.hit)return 'الشعاع العلوي يحتاج الوصول للقارب السفلي؛ تتبع نقطة الانعطاف الأولى ثم المجرى.';if(!b.hit)return 'الشعاع السفلي يحتاج القارب العلوي؛ اترك تقاطع الشعاعين شفافًا.';return 'لا بد أن تعمل ثماني مرايا فعلية فقط؛ أزل الانعكاسات غير المستخدمة.';}
