// CRYSTAL R02: central library sound, no change to independent world audio or engine contracts.
export function bindLibrarySound({settings,storage,audio,onChange=()=>{}}){
 const legacyKey='mindlab6:settings:audio-muted:v1',marker='mindlab6:settings:crystal-sound-migrated:v1';
 let migrationPending=false;
 try{
  if(storage&&storage.getItem(marker)!=='1'){
   const old=storage.getItem(legacyKey);
   if(old==='true'||old==='false'){
    const status=settings.status();
    if(['missing','ok','migrated'].includes(status)){
     const r=settings.update({sound:old==='false'});
     migrationPending=r.status!=='ok';
    }else migrationPending=true;
   }
   if(!migrationPending)storage.setItem(marker,'1');
  }
 }catch{migrationPending=true}
 const sync=()=>{audio.setMuted(!settings.get().sound);onChange(settings.get().sound)};
 const unsub=settings.subscribe(sync);sync();
 return Object.freeze({
  toggle(){if(migrationPending)return {status:'migration-pending'};return settings.update({sound:!settings.get().sound})},
  get migrationPending(){return migrationPending},
  dispose:unsub
 });
}
