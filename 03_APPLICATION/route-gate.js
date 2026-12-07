// CRYSTAL R02.3: ownership of async route transitions.
export function createRouteGate(){
 let generation=0;
 return Object.freeze({begin(){return ++generation},invalidate(){generation++},current(ticket){return ticket===generation}});
}
