export class AudioService {
 #current; #epoch=0; #hidden=false; muted=true;
 stop(){this.#epoch++;const a=this.#current;this.#current=undefined;if(a){try{a.pause()}finally{try{a.currentTime=0}catch{}}}}
 setMuted(value){this.muted=Boolean(value);if(this.muted)this.stop();}
 bindVisibility(doc,scope){const sync=()=>{this.#hidden=Boolean(doc.hidden);if(this.#hidden)this.stop()};scope.listen(doc,'visibilitychange',sync);scope.add(()=>this.stop());sync();}
 async play(audio){this.stop();if(this.muted||this.#hidden)return false;const epoch=this.#epoch;this.#current=audio;try{await audio.play();if(epoch!==this.#epoch){if(this.#current!==audio)audio.pause();return false}return true}catch{if(epoch===this.#epoch)this.stop();return false}}
}