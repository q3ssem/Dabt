// Local consistency boundary, not authentication against localStorage tampering.
import {stationContext,stationStorageKey,sameStationContext} from './station-context.js';
export function stationReceiptKey(context){return stationStorageKey(context).replace('mindlab6:save:station:v2:','mindlab6:receipt:station:v1:');}
function expected(context){return Object.freeze({kind:'station-completion',...context,receiptId:stationReceiptKey(context)});}
export class StationCompletion {
 #storage;#context;#key;
 constructor(storage,binding){this.#storage=storage;this.#context=stationContext(binding);this.#key=stationReceiptKey(this.#context);}
 read(){
  try{
   const raw=this.#storage.getItem(this.#key);if(raw===null)return {status:'missing'};
   const x=JSON.parse(raw),e=expected(this.#context);
   if(x?.schemaVersion!==1||!sameStationContext(x.owner,this.#context)||!x.receipt||Object.keys(x.receipt).length!==Object.keys(e).length||!Object.keys(e).every(k=>x.receipt[k]===e[k]))return {status:'invalid'};
   return {status:'ok',receipt:e};
  }catch{return {status:'unavailable-or-corrupt'}}
 }
 // Host calls only after a successful durable solved-state checkpoint.
 // Do not expose this service to driver code.
 record(id,engine){
  if(id!==this.#context.runtimeId||engine.isSolved()!==true)return false;
  const before=this.read();if(before.status!=='missing')return false;
  try{this.#storage.setItem(this.#key,JSON.stringify({schemaVersion:1,owner:this.#context,receipt:expected(this.#context)}));return true}catch{return false}
 }
 list(){return this.read().status==='ok'?[this.#context.runtimeId]:[];}
}
