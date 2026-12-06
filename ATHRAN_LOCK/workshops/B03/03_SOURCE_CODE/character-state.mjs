// Independent presentation adapter. No game rules, persistence, reward or Host ownership.
const configs = Object.freeze({
  ml10_07: {leader:'ward', start:'توقف الرمل في موضعين مختلفين. إحدى الساعات لا توافق السجل.', interact:'لا يمكن أن ترفع الرافعة حجرين في الوقت نفسه.', success:'التعديل وقع بعد اجتماع الكتبة.', discovery:'تاريخ السكون الصحيح؛ مخطط المسالك.'},
  ml10_08: {leader:'roaa', start:'هذه الطرق لم تُبنَ للتجارة فقط. إنها طرق نجاة.', interact:'لا أريد طريقًا جميلًا يترك آخر مجموعة في العراء.', success:'خرج الناس بخطة. لم يختفوا في ليلة واحدة.', discovery:'عهد الإتاحة؛ سجل ملاجئ إلى المكتبة.'},
  ml10_09: {leader:'ward', start:'إن تكرر النص ألف مرة، فلن يصير ألف شاهد.', interact:'هذه النسخة تقتبس من الأصل نفسه؛ لا نعدهما دليلين.', success:'القبطان لم يكتب هذه الرواية وحده.', discovery:'إحالة إلى مدخل قراءة مستقل في القبة.'}
});
const poseFor = Object.freeze({START:'welcome',INTERACT:'thinking',ERROR:'worried',HINT:'curious',SUCCESS:'happy'});
export function characterView(stationId, event, driver) {
  const c=configs[stationId];
  if (!c || typeof driver?.isSolved!=='function') throw new TypeError('station or driver');
  if (!event || !['START','INTERACT','ERROR','HINT','RESET','RESTORE','SUCCESS'].includes(event.type)) throw new TypeError('event');
  const solved=driver.isSolved()===true;
  let state, dialogue;
  if (solved) {state='SUCCESS';dialogue=c.success;}
  else switch(event.type){
    case 'START':case 'RESET': state='START';dialogue=c.start;break;
    case 'RESTORE':state=event.hasMoves===true?'INTERACT':'START';dialogue=state==='INTERACT'?c.interact:c.start;break;
    case 'INTERACT':if(event.accepted!==true) throw new Error('unconfirmed move');state='INTERACT';dialogue=c.interact;break;
    case 'ERROR':case 'HINT':if(typeof event.message!=='string'||!event.message.trim())throw new Error('missing engine feedback');state=event.type;dialogue=event.message;break;
    case 'SUCCESS':throw new Error('engine has not verified completion');
  }
  return Object.freeze({stationId,leader:c.leader,state,pose:poseFor[state],dialogue,discovery:state==='SUCCESS'?c.discovery:null,showBoard:state!=='SUCCESS'});
}
// Fallback is explicit, temporary and never claims distinct poses or production readiness.
export function chooseAsset(view, verifiedPosePaths, portraitPath){
  const p=verifiedPosePaths?.[`${view.leader}:${view.pose}`];
  if(typeof p==='string'&&p.length)return Object.freeze({src:p,status:'POSE_VERIFIED'});
  if(typeof portraitPath==='string'&&portraitPath.length)return Object.freeze({src:portraitPath,status:'TEMPORARY_ORIGINAL_PORTRAIT_POSE_MISSING'});
  return Object.freeze({src:null,status:'BLOCKED_ORIGINAL_ASSET_MISSING'});
}
