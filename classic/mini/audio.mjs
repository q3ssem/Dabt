// Quiet, one-shot instrumental gestures. No audio files, streaming, media elements,
// playlist, loops or MediaSession metadata; legacy Classic synthesis is untouched.
const tone=(type,hz,end,dur,gain,at=0)=>({type,hz,end,dur,gain,at});
const noise=(hz,end,dur,gain,at=0)=>tone('noise',hz,end,dur,gain,at);
const sine=(hz,end,dur,gain,at=0)=>tone('sine',hz,end,dur,gain,at);
const tri=(hz,end,dur,gain,at=0)=>tone('triangle',hz,end,dur,gain,at);

export const cues = Object.freeze({
  parking:Object.freeze({
    move:[noise(612,310,.16,.057),noise(1330,700,.052,.027,.003),tri(112,77,.082,.052,.048)],
    error:[tri(126,89,.092,.052),noise(430,240,.116,.049,.012)],
    win:[tri(293.66,293.66,.22,.067),tri(369.99,369.99,.21,.056,.085),sine(440,440,.30,.066,.17)]
  }),
  river:Object.freeze({
    move:[noise(1180,274,.242,.069),noise(2350,820,.091,.036,.017),sine(237,151,.092,.027,.038)],
    error:[sine(302,193,.138,.046),noise(620,312,.105,.042)],
    win:[sine(392,392,.26,.071),sine(493.88,493.88,.24,.061,.09),sine(587.33,587.33,.28,.061,.18),noise(1340,850,.23,.031,.02)],
    select:[sine(374,281,.085,.043),noise(1120,500,.06,.021,.004)],
    // Water is only scheduled from River's travel events, never ambience at rest.
    ripple:[noise(950,275,.28,.043),noise(1640,440,.19,.025,.107)],
    oar:[noise(720,282,.157,.049),noise(2170,780,.096,.036,.018),sine(164,92,.105,.028,.018)],
    splash:[noise(1200,462,.215,.043),noise(2580,1320,.119,.03,.016),sine(410,268,.083,.017,.058)]
  }),
  pipes:Object.freeze({
    move:[tri(576,549,.105,.067),sine(861,837,.119,.026,.007),sine(1421,1215,.074,.018,.002)],
    error:[tri(282,211,.13,.057),sine(651,619,.083,.026,.002)],
    win:[tri(329.63,329.63,.22,.068),sine(493.88,493.88,.20,.063,.088),sine(659.25,659.25,.29,.058,.166),tri(988,985,.16,.025,.17)],
    flow:[sine(337,514,.093,.044),noise(1050,610,.218,.043),sine(663,830,.128,.028,.096)]
  }),
  wind:Object.freeze({
    move:[sine(478,708,.095,.045),noise(2120,1270,.118,.045),noise(1380,1080,.088,.022,.052)],
    error:[sine(352,215,.151,.048),noise(1780,693,.151,.04)],
    win:[sine(440,440,.23,.067),sine(659.25,659.25,.23,.055,.085),sine(880,880,.31,.051,.167),noise(2090,1600,.27,.023,.09)],
    launch:[noise(2580,691,.245,.056),noise(1480,850,.254,.035,.07),sine(392,623,.177,.031,.02)],
    stamp:[sine(540,722,.14,.047),sine(925,804,.105,.025,.016)]
  })
});
const minGap={move:.060,error:.13,select:.06,ripple:.50,oar:.23,splash:.30,flow:.09,launch:.20,stamp:.22,win:0};
const floor=.0001;

// Context creation and resume happen on user interaction. The graph is ephemeral,
// flavour only (no game state) and bounded even if taps are repeated very rapidly.
export function createAudio(read, game='wind'){
  const palette=Object.hasOwn(cues,game)?cues[game]:cues.wind;
  let ctx=null,master=null,breath=null,idle=0,holdUntil=0,closed=false;
  const active=new Set(),last=new Map();
  const prefs=()=>read()||{};
  const audible=()=>!closed&&!globalThis.document?.hidden&&!prefs().muted;
  const level=()=>Math.min(1,Math.max(0,Number(prefs().volume??1)||0))*.9;
  const settled=(p)=>{if(p&&typeof p.catch==='function')p.catch(()=>{});};
  const stopIdle=()=>{clearTimeout(idle);idle=0;holdUntil=0};
  function cut(){
    for(const node of active){try{node.stop();}catch{}}
    active.clear();
  }
  function suspend(){
    if(ctx&&ctx.state!=='suspended'&&ctx.state!=='closed')settled(ctx.suspend());
  }
  function hold(ms=1900){
    if(!ctx||!audible())return;
    const now=performance.now();
    // A stamp or splash can play during a long confirmed victory. Its short
    // envelope must not shorten the interaction window reserved for the finale.
    holdUntil=Math.max(holdUntil,now+Math.min(8500,Math.max(500,ms)));
    clearTimeout(idle);
    idle=setTimeout(()=>{holdUntil=0;idle=0;suspend();},holdUntil-now);
  }
  function sync(){
    if(!ctx||closed)return;
    if(audible()){master.gain.value=level();return;}
    // Context time freezes while suspended; the next actual gesture starts a new cue.
    stopIdle();master.gain.value=0;last.clear();cut();suspend();
  }
  function warm(){
    if(!audible())return;
    try{
      if(!ctx){
        const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
        if(!Audio)return;
        ctx=new Audio();master=ctx.createGain();master.gain.value=level();master.connect(ctx.destination);
      }
      if(ctx.state!=='running')Promise.resolve(ctx.resume()).then(()=>{if(!audible())suspend();},()=>{});
      hold();
    }catch{}
  }
  function noiseBuffer(){
    if(breath)return breath;
    breath=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.32),ctx.sampleRate);
    const data=breath.getChannelData(0);
    let n=62419;
    for(let i=0;i<data.length;i++){
      n^=n<<13;n^=n>>>17;n^=n<<5;
      data[i]=((n>>>0)/2147483648-1)*.75;
    }
    return breath;
  }
  function play(kind){
    if(!audible()||!Object.hasOwn(palette,kind))return false;
    if(kind==='win')stopIdle();
    warm();
    if(!ctx||!master)return false;
    const now=ctx.currentTime,seen=last.get(kind);
    if(seen!==undefined&&now-seen<(minGap[kind]??.10))return false;
    last.set(kind,now);
    if(kind==='win'||active.size>8)cut();
    sync();
    try{
      for(const n of palette[kind]){
        const a=now+.012+n.at,b=a+n.dur,noiseVoice=n.type==='noise';
        const src=noiseVoice?ctx.createBufferSource():ctx.createOscillator(),env=ctx.createGain();
        const filter=noiseVoice?ctx.createBiquadFilter():null;
        if(filter){
          src.buffer=noiseBuffer();filter.type='bandpass';filter.Q.value=.78;
          src.connect(filter);filter.connect(env);
          filter.frequency.setValueAtTime(n.hz,a);filter.frequency.exponentialRampToValueAtTime(n.end,b);
        }else{
          src.type=n.type;src.frequency.setValueAtTime(n.hz,a);src.frequency.exponentialRampToValueAtTime(n.end,b);
          src.connect(env);
        }
        const peak=a+(noiseVoice ? .026 : .018);
        env.gain.setValueAtTime(floor,a);env.gain.linearRampToValueAtTime(n.gain,peak);
        env.gain.exponentialRampToValueAtTime(floor,b);env.connect(master);
        active.add(src);
        src.onended=()=>{active.delete(src);try{src.disconnect();filter?.disconnect();env.disconnect();}catch{}};
        src.start(a);src.stop(b+.012);
      }
      return true;
    }catch{return false;}
  }
  function dispose(){
    if(closed)return;
    stopIdle();closed=true;
    if(!ctx)return;
    master.gain.value=0;cut();
    settled(ctx.close());breath=null;ctx=null;
  }
  function cancel(){stopIdle();last.clear();cut();hold(550);}
  return {warm,play,sync,hold,cancel,dispose};
}
