// Positions along each vehicle's axis are the sole mutable geometry. The exit is a
// distinct move past the east edge, not merely a clear lane or touching the edge.
export class Harbor {
  constructor(stage, restored=null) {
    this.stage=stage; this.initial=stage.cars.map(c=>c[c[3]?0:1]); this.reset();
    if(restored) this.restore(restored);
  }
  reset(){this.pos=this.initial.slice();this.history=[];this.won=false;}
  range(i){
    const car=this.stage.cars[i]; if(!car) return [0,0];
    const vertical=!!car[3],fixed=car[vertical?1:0],start=this.pos[i];
    let min=0,max=this.stage.boardSize-car[2];
    this.stage.cars.forEach((other,j)=>{
      if(i===j)return;
      const same=!!other[3]===vertical, anchor=other[other[3]?1:0];
      if(same?anchor!==fixed:(this.pos[j]>fixed || this.pos[j]+other[2]<=fixed))return;
      const first=same?this.pos[j]:anchor, last=first+(same?other[2]:1)-1;
      if(last<start)min=Math.max(min,last+1);
      else if(first>start)max=Math.min(max,first-car[2]);
    });
    const exit=i===0&&max+car[2]===this.stage.boardSize;
    return [min-start,max-start+Number(exit)];
  }
  slide(i,delta){
    if(this.won || !Number.isSafeInteger(i)||i<0||i>=this.pos.length||!Number.isSafeInteger(delta)||!delta||this.history.length>=20000)return false;
    const [lo,hi]=this.range(i);
    if(delta<lo||delta>hi)return false;
    const n=this.pos[i]+delta;
    this.history.push([i,delta]);this.won=i===0&&n+this.stage.cars[i][2]>this.stage.boardSize;
    this.pos[i]=n-Number(this.won);return true;
  }
  undo(){
    if(!this.history.length)return false;
    const [i,d]=this.history.pop();this.pos[i]-=d-Number(this.won);this.won=false;return true;
  }
  save(){return {version:1,id:this.stage.id,moves:this.history.map(m=>m.slice())};}
  restore(s){
    if(s?.version!==1||s.id!==this.stage.id||!Array.isArray(s.moves)||s.moves.length>20000)return false;
    const test=new Harbor(this.stage);
    for(const m of s.moves)if(!Array.isArray(m)||m.length!==2||!test.slide(...m))return false;
    this.pos=test.pos;this.history=test.history;this.won=test.won;return true;
  }
}
