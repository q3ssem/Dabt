// Single source of puzzle identity and availability: PUZZLE_REGISTRY.json.
export function registerDragonWar(registry,ledger){
 if(ledger?.schemaVersion!==2||ledger.puzzles?.length!==86)throw Error('invalid DragonWar ledger');
 const seen=new Set(),active=new Set(ledger.active);
 for(const puzzle of ledger.puzzles){
  if(!/^\d{3}$/.test(puzzle.historicalNumber)||!/^pz_[a-z0-9_]+$/.test(puzzle.id)||seen.has(puzzle.id))throw Error('invalid puzzle identity');
  seen.add(puzzle.id);
  if(!active.has(puzzle.id))continue;
  if(puzzle.integrationStatus!=='ADAPTER_IMPLEMENTED')throw Error('unintegrated active puzzle');
  registry.register({id:puzzle.id,version:puzzle.runtimeVersion},()=>import('./'+puzzle.historicalNumber+'/driver.mjs'));
 }
 if([...active].some(id=>!seen.has(id)))throw Error('unknown active puzzle');
}
