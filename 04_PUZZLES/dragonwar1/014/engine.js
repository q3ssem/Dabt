// Clean-room experimental engine. Only puzzle rules and reference artwork are retained.
export function makeGame(definition){
 let selected=null,trial=null,won=false,notice='تتبّع علاقات الاعتماد، ثم اختبر النوع الذي بدأ منه الانطفاء.',phase='start';
 function predict(first){const live=definition.names.map((_,i)=>i!==first),waves=[];for(let turn=0;turn<live.length;turn++){const fallen=[];for(let i=0;i<live.length;i++){if(!live[i])continue;const rule=definition.rules[i],supported=rule.mode==='all'?rule.needs.every(j=>live[j]):rule.needs.some(j=>live[j]);if(!supported)fallen.push(i)}if(!fallen.length)break;waves.push(fallen);for(const i of fallen)live[i]=false}return{live,waves}}
 function snapshot(){return structuredClone({selected,trial,won,notice,phase,definition})}
 function act(action){if(!action||typeof action.kind!=='string')return false;if(won)return false;
  if(action.kind==='select'){const i=action.index;if(!Number.isInteger(i)||i<0||i>=definition.names.length)return false;if(definition.observed[i]){notice='هذا النوع بقي مضيئًا في المشهد؛ ابحث بين الأنواع المنطفئة.';phase='error';return true}selected=i;trial=null;notice='اخترت '+definition.names[i]+'؛ اختبر كيف ينتقل أثر غيابه.';phase='interact';return true}
  if(action.kind==='hint'){phase='hint';if(selected===null)notice='المورد الذي يكفيه أحد مصدرين يبقى حيًا ما دام أحدهما حيًا؛ ابدأ بهذه العلاقات.';else if(trial)notice=trial.differences.length===1?'بقي اختلاف واحد بين فرضيتك والمشهد؛ راجع المورد الذي يحتاج إلى مصدرين معًا.':'تتبّع موجة الانطفاء خطوة خطوة، وانتبه للفرق بين «كلاهما» و«أحدهما».';else notice='افترض غياب اختيارك أولًا، ثم أعد تقييم كل علاقة حتى يستقر المشهد.';return true}
  if(action.kind==='check'){if(selected===null){notice='اختر نوعًا منطفئًا أولًا.';phase='error';return true}const p=predict(selected);trial={...p,differences:p.live.flatMap((v,i)=>v!==definition.observed[i]?[i]:[])};won=trial.differences.length===0;phase=won?'success':'error';notice=won?'عادت الحياة إلى المدينة.':`فرضيتك تغيّر حالة ${trial.differences.length} من الأنواع عن المشهد المرصود.`;return true}return false;
 }
 return Object.freeze({act,snapshot});
}
