export class AudioService {
 #current; #epoch=0; #hidden=false; muted=true;
 stop(){this.#epoch++;const a=this.#current;this.#current=undefined;if(a){try{a.pause()}catch{}finally{try{a.currentTime=0}catch{}}}}
 setMuted(value){this.muted=Boolean(value);if(this.muted)this.stop();}
 bindVisibility(doc,scope){
  let suspended=false;
  const sync=()=>{this.#hidden=suspended||Boolean(doc.hidden);if(this.#hidden)this.stop()};
  scope.listen(doc,'visibilitychange',sync);
  // pagehide covers navigation and the back/forward cache; never auto-resume audio.
  const view=doc.defaultView;
  if(view){
   scope.listen(view,'pagehide',()=>{suspended=true;sync()});
   scope.listen(view,'pageshow',()=>{suspended=false;sync()});
  }
  scope.add(()=>{this.#hidden=true;this.stop()});sync();
 }
 async play(audio){
  this.stop();if(this.muted||this.#hidden)return false;
  const epoch=this.#epoch;this.#current=audio;
  try{audio.playsInline=true}catch{}
  try{await audio.play();if(epoch!==this.#epoch){if(this.#current!==audio)try{audio.pause()}catch{}return false}return true}
  catch{if(epoch===this.#epoch)this.stop();return false}
 }
}
