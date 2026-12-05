// R04.20 — font and text settings (TITAN). Central font stack, bounded text scale, weight and
// spacing, applied as CSS custom properties on the document root. Engines read the variables;
// they never set global font sizes themselves. Arabic: no letter-spacing (it breaks joining).
export const FONT_STACK="'Tajawal','IBM Plex Sans Arabic',system-ui,-apple-system,'Segoe UI',sans-serif";
export const TEXT_LIMITS=Object.freeze({scale:[0.9,1.4],weight:[400,700],lineHeight:[1.4,1.9],wordSpacing:[0,0.2]});
const clamp=(v,[a,b],d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;
export function normalizeText(input={}){
 return Object.freeze({
  scale:Math.round(clamp(input.scale,TEXT_LIMITS.scale,1)*20)/20,
  weight:clamp(input.weight,TEXT_LIMITS.weight,400)>=550?700:400,
  lineHeight:Math.round(clamp(input.lineHeight,TEXT_LIMITS.lineHeight,1.6)*10)/10,
  wordSpacing:Math.round(clamp(input.wordSpacing,TEXT_LIMITS.wordSpacing,0)*100)/100
 });
}
export function textVariables(input){
 const s=normalizeText(input);
 return Object.freeze({'--ml-font':FONT_STACK,'--ml-text-scale':String(s.scale),'--ml-font-size':(16*s.scale).toFixed(1)+'px','--ml-weight':String(s.weight),'--ml-strong-weight':String(s.weight===700?800:700),'--ml-line-height':String(s.lineHeight),'--ml-word-spacing':s.wordSpacing+'em','--ml-letter-spacing':'0'});
}
export function applyText(doc,input){const vars=textVariables(input);for(const [k,v] of Object.entries(vars))doc.documentElement.style.setProperty(k,v);return vars;}
