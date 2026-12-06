export function makeGame(definition){
 let selected=null,marks=definition.rows.map(()=>null),won=false,phase='start',notice='اختر السجل السليم، ثم علّم الحقيقة المتغيّرة في كل سجل آخر.';
 function differences(row,truth){return row.flatMap((value,i)=>value!==truth[i]?[i]:[])}
 function snapshot(){return structuredClone({selected,marks,won,phase,notice,definition})}
 function act(a){if(!a||typeof a.kind!=='string'||won)return false;
  if(a.kind==='source'){if(!Number.isInteger(a.index)||a.index<0||a.index>=definition.rows.length)return false;selected=a.index;marks[selected]=null;phase='interact';notice='افترضت سلامة '+definition.sources[selected]+'؛ قارن كل سجل آخر به، حقيقة بحقيقة.';return true}
  if(a.kind==='mark'){if(!Number.isInteger(a.row)||!Number.isInteger(a.column)||a.row<0||a.row>=marks.length||a.column<0||a.column>=definition.attributes.length)return false;if(selected===a.row){notice='السجل الذي افترضته سليمًا لا تضع فيه علامة خطأ.';phase='error';return true}marks[a.row]=marks[a.row]===a.column?null:a.column;phase='interact';notice='تغيّرت علامة المقارنة في '+definition.sources[a.row]+'.';return true}
  if(a.kind==='hint'){phase='hint';if(selected===null)notice='اتفاق عدة مصادر لا يثبت صحتها. افترض سلامة سجل، واختبر هل يختلف كل سجل آخر عنه في حقيقة واحدة بالضبط.';else{const impossible=definition.rows.some((r,i)=>i!==selected&&differences(r,definition.rows[selected]).length!==1);notice=impossible?'فرضيتك لا تجعل كل سجل آخر مختلفًا في حقيقة واحدة بالضبط؛ راجع السجلات المتطابقة أو ذات الاختلافين.':'قارن علاماتك بالقيم المكتوبة، لا بعدد السجلات التي تكرر الادعاء نفسه.';}return true}
  if(a.kind==='check'){if(selected===null||marks.some((m,i)=>i!==selected&&m===null)){notice='عيّن السجل السليم وعلّم خانة واحدة في كل سجل آخر.';phase='error';return true}const proposed=definition.rows[selected];won=definition.rows.every((r,i)=>{if(i===selected)return true;const diff=differences(r,proposed);return diff.length===1&&marks[i]===diff[0]});phase=won?'success':'error';notice=won?'استقام الأثر مع روايته الأولى.':'لا تفسّر فرضيتك جميع السجلات وفق قاعدة الخطأ الواحد.';return true}return false;
 }
 return Object.freeze({act,snapshot});
}
