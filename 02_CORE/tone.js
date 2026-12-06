// Functional interaction audio; playback ownership remains with AudioService.
function wave(length,sample){
 const rate=8000,bytes=new Uint8Array(44+length*2),v=new DataView(bytes.buffer);
 const str=(off,s)=>[...s].forEach((c,i)=>v.setUint8(off+i,c.charCodeAt(0)));
 str(0,'RIFF');v.setUint32(4,36+length*2,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,length*2,true);
 for(let i=0;i<length;i++)v.setInt16(44+i*2,sample(i,rate),true);
 const binary=Array.from({length:Math.ceil(bytes.length/8192)},(_,i)=>String.fromCharCode(...bytes.subarray(i*8192,(i+1)*8192))).join('');
 return new Audio('data:audio/wav;base64,'+btoa(binary));
}

export function interactionTone(kind='tap'){
 const length=kind==='success'?2400:640;
 const freq=kind==='success'?660:kind==='error'?180:kind==='hint'?440:330;
 return wave(length,(i,rate)=>Math.sin(2*Math.PI*freq*i/rate)*5000*Math.sin(Math.PI*i/length));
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
