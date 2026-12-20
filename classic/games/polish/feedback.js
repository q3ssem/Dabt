/* Feedback only: the piano notes and all scored sound stimuli remain authored.
   Share the engine's context, mute, master volume and pause/disposal lifecycle. */
(() => {
 const id=new URLSearchParams(location.search).get('game');
 const index=window.__ML_CLASSIC_IDS.indexOf(id);
 if(index<0)return;
 const notes=[392,440,493.88,523.25,587.33,659.25,698.46,783.99];
 const root=notes[index%notes.length]*Math.pow(2,Math.floor(index/notes.length)/12);
 const sources=new Set();
 const stop=()=>{for(const node of sources){try{node.stop();}catch{}}sources.clear();};
 const hush=DX.hush;
 DX.hush=function(){stop();return hush.apply(this,arguments);};
 addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 function note(f,start,duration,volume=.075){
  if(S.st.mute||document.hidden||!audioOK()||sources.size>=10)return;
  const oscillator=AC.createOscillator(),gain=AC.createGain(),at=AC.currentTime+.008+start;
  oscillator.type='sine';oscillator.frequency.value=f;
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(volume,at+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  oscillator.connect(gain);gain.connect(MASTER);sources.add(oscillator);
  oscillator.onended=()=>{sources.delete(oscillator);oscillator.disconnect();gain.disconnect();};
  oscillator.start(at);oscillator.stop(at+duration+.02);
 }
 sfx.ok=mult=>{const m=Math.min(4,Math.max(1,mult|0));note(root,0,.13);note(root*Math.pow(2,(4+m)/12),.045,.14,.045);};
 sfx.bad=()=>{note(196,0,.10,.055);note(174.61,.07,.12,.04);};
 sfx.win=()=>{[1,1.25,1.5,2].forEach((ratio,i)=>note(root*ratio,i*.075,.24,.065));};
})();
