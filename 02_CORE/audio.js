export class AudioService {
 #current; muted=true;
 stop(){const a=this.#current;this.#current=undefined;if(a){a.pause();a.currentTime=0;}}
 setMuted(value){this.muted=Boolean(value);if(this.muted)this.stop();}
 async play(audio){this.stop();if(this.muted)return false;this.#current=audio;try{await audio.play();if(this.#current!==audio){audio.pause();return false}return true}catch{if(this.#current===audio)this.#current=undefined;return false}}
}