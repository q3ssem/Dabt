// CRYSTAL R02.2: world-local preference; no engine changes.
export function bindWorldSound({storage,key,audio,onChange=()=>{},onError=()=>{}}){
 let saved=null;try{saved=storage.getItem(key)}catch{}
 const sync=()=>onChange(audio.muted);
 audio.setMuted(saved==='off');sync();
 return Object.freeze({toggle(){const next=!audio.muted;try{const value=next?'off':'on';storage.setItem(key,value);if(storage.getItem(key)!==value)throw Error('write verification failed')}catch{onError();return false}audio.setMuted(next);sync();return true}});
}
