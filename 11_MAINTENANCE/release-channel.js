// Build-time policy only. An environment flag is not authentication.
// Production artifact must omit developer routes, scripts and private reports.
export const ENGINEERING_CHANNELS=Object.freeze(['development','preview','production']);
export function engineeringPolicy(channel){
 if(!ENGINEERING_CHANNELS.includes(channel))throw Error('unknown release channel');
 const visible=channel!=='production';
 return Object.freeze({channel,showControlCenter:visible,includeDeveloperBundle:visible,requiresProtectedPreview:channel==='preview'});
}
export function auditProductionInventory(paths){
 if(!Array.isArray(paths)||paths.some(p=>typeof p!=='string'||!p||p.includes('\\')||p.startsWith('/')||p.split('/').some(x=>x==='..'||x==='.'||!x)||p.includes('%')))throw Error('invalid output inventory');
 const blocked=paths.filter(p=>/(^|\/)(?:engineering|developer|control-center|09_QA|01_HANDOFF|11_MAINTENANCE|preview-qa)(?:\/|[.-]|$)/i.test(p));
 return {pass:blocked.length===0,blocked};
}
