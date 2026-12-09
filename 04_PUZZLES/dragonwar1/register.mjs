// Single source of puzzle identity and availability: PUZZLE_REGISTRY.json.
// TITAN II: with package manifests every engine is loaded through the verified importer
// (SHA-256 of every code file before evaluation). Identity, version and catalog visibility come
// from the ledger and must match the manifest; any mismatch refuses the whole registration.
export function registerDragonWar(registry,ledger,{packages=null,importer=null}={}){
 if(ledger?.schemaVersion!==2||!Array.isArray(ledger.puzzles)||ledger.puzzles.length!==ledger.expectedIdentities)throw Error('invalid DragonWar ledger');
 const seen=new Set(),active=new Set(ledger.active);
 const pkgs=packages?new Map(packages.packages.map(p=>[p.id,p])):null;
 if(packages&&(packages.kind!=='mindlab6-engine-packages'||packages.count!==ledger.expectedIdentities||packages.packages?.length!==packages.count||!importer))throw Error('invalid engine package manifests');
 for(const puzzle of ledger.puzzles){
  if(!/^\d{3}$/.test(puzzle.historicalNumber)||!/^pz_[a-z0-9_]+$/.test(puzzle.id)||seen.has(puzzle.id))throw Error('invalid puzzle identity');
  seen.add(puzzle.id);
  if(!active.has(puzzle.id))continue;
  if(puzzle.integrationStatus!=='ADAPTER_IMPLEMENTED')throw Error('unintegrated active puzzle');
  if(pkgs){const pkg=pkgs.get(puzzle.id);if(!pkg||pkg.version!==puzzle.runtimeVersion||pkg.number!==puzzle.historicalNumber||pkg.visibility!==puzzle.catalogVisibility)throw Error('package manifest mismatch: '+puzzle.id);
   registry.register({id:puzzle.id,version:puzzle.runtimeVersion},options=>importer.load(pkg,options));}
  else registry.register({id:puzzle.id,version:puzzle.runtimeVersion},()=>import('./'+puzzle.historicalNumber+'/driver.mjs'));
 }
 if([...active].some(id=>!seen.has(id)))throw Error('unknown active puzzle');
}
