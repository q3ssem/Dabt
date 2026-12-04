export class Progress {
 #won=new Set();
 record(id,engine){if(!engine.isSolved())return false;if(this.#won.has(id))return false;this.#won.add(id);return true;}
 list(){return [...this.#won];}
}