// Functional interaction audio; playback ownership remains with AudioService.
export function interactionTone(kind='tap'){
 const rate=8000,length=kind==='success'?2400:640,bytes=new Uint8Array(44+length*2),v=new DataView(bytes.buffer);
 const str=(off,s)=>[...s].forEach((c,i)=>v.setUint8(off+i,c.charCodeAt(0)));
 str(0,'RIFF');v.setUint32(4,36+length*2,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,length*2,true);
 const freq=kind==='success'?660:kind==='error'?180:kind==='hint'?440:330;
 for(let i=0;i<length;i++)v.setInt16(44+i*2,Math.sin(2*Math.PI*freq*i/rate)*5000*Math.sin(Math.PI*i/length),true);
 return new Audio('data:audio/wav;base64,'+btoa(String.fromCharCode(...bytes)));
}
