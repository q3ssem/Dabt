// Functional interaction audio; playback ownership remains with AudioService.
function waveURL(length,sample,rate=8000){
 const bytes=new Uint8Array(44+length*2),v=new DataView(bytes.buffer);
 const str=(off,s)=>[...s].forEach((c,i)=>v.setUint8(off+i,c.charCodeAt(0)));
 str(0,'RIFF');v.setUint32(4,36+length*2,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,length*2,true);
 for(let i=0;i<length;i++)v.setInt16(44+i*2,sample(i,rate),true);
 const binary=Array.from({length:Math.ceil(bytes.length/8192)},(_,i)=>String.fromCharCode(...bytes.subarray(i*8192,(i+1)*8192))).join('');
 return 'data:audio/wav;base64,'+btoa(binary);
}
const wave=(length,sample)=>new Audio(waveURL(length,sample));
const effectCache=new Map();
const EFFECT_RATE=22050;
function effect(key,seconds,sample){
 if(!effectCache.has(key)){if(effectCache.size>=32)effectCache.delete(effectCache.keys().next().value);effectCache.set(key,waveURL(Math.round(seconds*EFFECT_RATE),sample,EFFECT_RATE))}
 return new Audio(effectCache.get(key));
}
const envelope=(t,d,attack=.008)=>t<=0||t>=d?0:Math.min(1,t/attack)*Math.pow(1-t/d,2);
const bell=(t,f)=>.76*Math.sin(2*Math.PI*f*t)+.17*Math.sin(4*Math.PI*f*t)*Math.exp(-12*t)+.07*Math.sin(6*Math.PI*f*t)*Math.exp(-18*t);

// Original short feedback palette. Functional echo and note sequences below
// are intentionally kept byte-identical, including their research timing.
const PALETTE=Object.freeze({
 tap:{duration:.095,notes:[[0,440,.09,.15]]},
 error:{duration:.16,notes:[[0,247,.15,.14],[.04,196,.11,.07]]},
 hint:{duration:.23,notes:[[0,392,.15,.11],[.075,523.25,.15,.10]]},
 success:{duration:.38,notes:[[0,392,.21,.10],[.075,493.88,.23,.10],[.15,587.33,.22,.12]]}
});
export function interactionTone(kind='tap'){
 const key=Object.hasOwn(PALETTE,kind)?kind:'tap',p=PALETTE[key];
 return effect(key,p.duration,(i,rate)=>{
  const time=i/rate;let sum=0;
  for(const [start,f,d,gain] of p.notes){const t=time-start;sum+=gain*envelope(t,d)*bell(t,f)}
  return Math.round(32767*Math.max(-.5,Math.min(.5,sum)));
 });
}
export function pluckTone(hz){
 if(!Number.isFinite(hz)||hz<50||hz>2000)return null;
 return effect('pluck:'+hz,.44,(i,rate)=>{
  const t=i/rate;if(t>=.32)return 0;
  const g=envelope(t,.32,.006),p=2*Math.PI*hz*t;
  // Shared envelope and harmonics across all strings; same pitch and 440ms slot.
  return Math.round(32767*.17*g*(.72*Math.sin(p)+.19*Math.sin(2*p)*Math.exp(-10*t)+.09*Math.sin(3*p)*Math.exp(-18*t)));
 });
}

export function echoTone(frequency, delaySeconds){
 const rate=8000;
 const delay=Math.round(delaySeconds*rate);
 const pulse=Math.round(.1*rate);
 const amplitude=(index,rate)=>index<0||index>=pulse?0:
  Math.sin(2*Math.PI*frequency*index/rate)*1460*Math.min(index/(rate*.01),(pulse-index)/(rate*.09));
 return wave(delay+pulse,(i,rate)=>amplitude(i,rate)+amplitude(i-delay,rate));
}

export function noteSequence(notes) {
 const step = 1600;
 return wave(notes.length * step, (sample, rate) => {
  const note = notes[Math.floor(sample / step)];
  if (!Number.isFinite(note) || note < 0 || note > 12) return 0;
  const time = (sample % step) / rate;
  const gain = Math.max(0, Math.min(time/.015, (.17-time)/.155));
  return Math.sin(2*Math.PI*220*2**(note/12)*time)*1800*gain;
 });
}

export function frequencySequence(frequencies) {
 const step = 3520;
 return wave(frequencies.length * step, (sample, rate) => {
  const hz = frequencies[Math.floor(sample / step)];
  if (!Number.isFinite(hz) || hz <= 0) return 0;
  const time = (sample % step) / rate;
  const gain = Math.max(0, Math.min(time / .015, (.32-time) / .305));
  return Math.sin(2*Math.PI*hz*time)*1800*gain;
 });
}


/** R04.1 — material identity for each legacy-runtime puzzle.
 * Only public puzzle identity and existing feedback kind are inputs.
 * No cell, answer, hidden state, score or puzzle difficulty can affect sound.
 * Authored recordings and functional auditory clues retain precedence.
 */
export const PUZZLE_SOUND_PROFILES=Object.freeze(Object.fromEntries([["001","parchment",310,0.135,"map parchment"],["002","crystal",285,0.19,"Athran heart"],["006","rope",178,0.16,"mist bridge"],["007","wood",145,0.135,"harbor timber"],["008","water",320,0.19,"current eddy"],["009","stone",95,0.15,"giant footfall"],["010","grass",185,0.13,"herd pasture"],["011","sand",255,0.18,"time sediment"],["012","glass",585,0.21,"lighthouse lens"],["013","parchment",238,0.17,"voyage ledger"],["014","brick",210,0.14,"city masonry"],["015","water",185,0.18,"returning current"],["016","crystal",390,0.115,"neutral echo controls"],["017","stone",168,0.19,"artifact stone"],["018","wood",278,0.14,"name tree"],["019","root",120,0.175,"root movement"],["020","clock",415,0.12,"shadow clock"],["021","shell",610,0.19,"shell resonance"],["022","water",490,0.17,"clear spring"],["023","reed",330,0.18,"deep song"],["024","feather",370,0.13,"wing flutter"],["025","reed",220,0.21,"valley resonance"],["029","ceramic",405,0.105,"logic tile"],["031","spark",760,0.105,"lamp switch"],["033","ceramic",315,0.14,"tool assembly"],["034","metal",190,0.18,"gatekeeper"],["035","clock",550,0.11,"clockwork fallback"],["036","stone",280,0.15,"etched stone"],["037","crystal",465,0.175,"dragon inscription"],["038","clock",335,0.15,"clock engineer"],["039","water",265,0.17,"garden channel"],["040","stone",130,0.18,"royal hall"],["041","crystal",355,0.2,"last heart"],["043","parchment",180,0.14,"prison record"],["044","metal",155,0.155,"last prisoner latch"],["045","stone",225,0.14,"statue"],["046","parchment",390,0.13,"diary page"],["047","metal",305,0.13,"gate lock"],["048","brick",115,0.19,"maze room"],["049","glass",710,0.16,"color mirror"],["050","glass",455,0.13,"transparent map"],["051","glass",825,0.18,"mirror queen"],["052","parchment",285,0.12,"story clue"],["054","metal",425,0.17,"weighing scale"],["057","ceramic",515,0.12,"shape tile"],["059","sand",110,0.15,"excavation"],["060","cloth",240,0.15,"tent fabric"],["061","sand",175,0.19,"buried treasure"],["063","bone",170,0.145,"bone"],["064","stone",260,0.16,"first trace"],["065","water",575,0.19,"sky lake"],["066","wood",105,0.18,"ship hull"],["067","grass",340,0.15,"spore garden"],["068","rope",135,0.19,"valley bridge"],["069","fire",215,0.15,"cave torch"],["070","metal",365,0.14,"chest latch"],["071","coin",660,0.14,"booty coin"],["072","water",235,0.21,"reef surf"],["073","bell",440,0.24,"wreck bell fallback"],["074","stone",110,0.22,"temple door"],["075","wood",82,0.19,"sinking hull"],["076","parchment",205,0.18,"torn chart"],["077","stone",195,0.18,"tide rock"],["078","parchment",345,0.14,"captain ledger"],["079","crystal",525,0.21,"star compass"],["080","water",405,0.2,"coral gate"],["081","shell",470,0.14,"harp controls only"],["082","bone",125,0.16,"dragon egg"],["083","cloth",195,0.13,"quiet patrol step"],["084","stone",75,0.2,"trench shadow"],["085","bell",730,0.21,"constellation"],["086","shell",365,0.2,"ocean throne"]].map(([id,material,hz,duration,label])=>[id,Object.freeze({material,hz,duration,label})])));
const MATERIALS=Object.freeze({
 parchment:[.12,.23,.65,1.4,.01],wood:[.66,.24,.10,2.13,.004],stone:[.58,.25,.17,1.62,.003],brick:[.48,.32,.20,1.87,.003],ceramic:[.57,.34,.09,2.47,.003],
 metal:[.43,.47,.10,2.76,.003],clock:[.46,.35,.19,3.33,.002],coin:[.44,.52,.04,2.93,.002],bell:[.42,.55,.03,2.41,.005],glass:[.47,.49,.04,2.81,.005],crystal:[.55,.42,.03,2.01,.008],
 water:[.25,.23,.52,1.67,.025],shell:[.50,.40,.10,1.89,.008],reed:[.64,.30,.06,2.00,.018],rope:[.19,.18,.63,1.31,.012],root:[.43,.24,.33,1.41,.009],sand:[.10,.16,.74,1.25,.008],grass:[.12,.22,.66,1.55,.013],feather:[.10,.20,.70,1.72,.018],cloth:[.14,.18,.68,1.20,.016],bone:[.63,.28,.09,2.31,.003],spark:[.32,.36,.32,3.21,.003],fire:[.14,.27,.59,1.48,.008]
});
const FEEDBACK=Object.freeze({tap:[1,1],error:[.72,1.25],hint:[1.25,1.3],success:[1.5,1.8]});
export function puzzleTone(number,kind='tap'){
 const id=String(number).padStart(3,'0'),profile=PUZZLE_SOUND_PROFILES[id];
 if(!profile)return interactionTone(kind);
 const k=Object.hasOwn(FEEDBACK,kind)?kind:'tap',[pitch,timeScale]=FEEDBACK[k];
 const [fund,partial,noiseWeight,ratio,attack]=MATERIALS[profile.material],d=profile.duration*timeScale,hz=profile.hz*pitch;
 // Deterministic filtered noise, damped inharmonic resonators and material-specific
 // modulation. Seeds are fixed by public identity; repeated actions do not leak clues.
 let seed=(Number(id)*2654435761)>>>0,low=0,slower=0;
 return effect('puzzle:'+id+':'+k,d+.012,(i,rate)=>{
  const t=i/rate;if(t>=d)return 0;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const white=seed/2147483648-1;
  low+=.24*(white-low);slower+=.035*(low-slower);
  const env=envelope(t,d,attack),phase=2*Math.PI*hz*t;
  let resonance=fund*Math.sin(phase)*Math.exp(-4*t)+partial*Math.sin(phase*ratio)*Math.exp(-15*t);
  let texture=(low-slower)*noiseWeight;
  if(['water','feather','grass','cloth','rope','parchment','sand','fire','root'].includes(profile.material)){
   const swell=.60+.40*Math.sin(2*Math.PI*(profile.material==='water'?8:17)*t);
   texture*=swell;
   if(profile.material==='water')resonance+=.22*Math.sin(phase*(1+.5*t/d))*Math.exp(-7*t);
   if(profile.material==='fire')texture*=.65+.35*Math.sin(2*Math.PI*31*t);
  }
  if(k==='hint'||k==='success'){
   const start=d*(k==='success'?.30:.44),u=t-start;
   if(u>0)resonance+=.34*Math.sin(2*Math.PI*hz*1.5*u)*envelope(u,d-start,.008);
  }else if(k==='error')resonance*=.8+.2*Math.cos(2*Math.PI*11*t);
  return Math.round(32767*Math.max(-.5,Math.min(.5,.24*env*(resonance+texture))));
 });
}
