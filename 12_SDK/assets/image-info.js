// Pure image header reader shared by the Node asset studio and the browser studio (R04.39).
export function imageInfo(buf){
 const b=buf instanceof Uint8Array?buf:new Uint8Array(buf);const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(b.length>=26&&b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47){const ct=b[25];return {format:'png',width:dv.getUint32(16),height:dv.getUint32(20),alpha:ct===4||ct===6||hasChunk(b,'tRNS')}}
 if(b.length>4&&b[0]===0xff&&b[1]===0xd8){let i=2;while(i+9<b.length){if(b[i]!==0xff){i++;continue}const m=b[i+1];if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m))return {format:'jpeg',width:dv.getUint16(i+7),height:dv.getUint16(i+5),alpha:false};i+=2+dv.getUint16(i+2)}return {format:'jpeg',width:null,height:null,alpha:false}}
 if(b.length>30&&String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'){const kind=String.fromCharCode(...b.slice(12,16));
  if(kind==='VP8X')return {format:'webp',width:1+(b[24]|b[25]<<8|b[26]<<16),height:1+(b[27]|b[28]<<8|b[29]<<16),alpha:!!(b[20]&0x10)};
  if(kind==='VP8L')return {format:'webp',width:1+((b[22]<<8|b[21])&0x3fff),height:1+(((b[24]<<16|b[23]<<8|b[22])>>6)&0x3fff),alpha:!!(b[24]&0x10)};
  if(kind==='VP8 ')return {format:'webp',width:dv.getUint16(26,true)&0x3fff,height:dv.getUint16(28,true)&0x3fff,alpha:false}}
 const head=new TextDecoder().decode(b.slice(0,512));
 if(/<svg[\s>]/i.test(head)){const w=/\bwidth="([\d.]+)/.exec(head),h=/\bheight="([\d.]+)/.exec(head);return {format:'svg',width:w?+w[1]:null,height:h?+h[1]:null,alpha:true,vector:true}}
 return {format:'unknown'};
}
function hasChunk(b,name){let i=8;while(i+8<b.length){const len=(b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3])>>>0,t=String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7]);if(t===name)return true;if(t==='IDAT')return false;i+=12+len}return false}

