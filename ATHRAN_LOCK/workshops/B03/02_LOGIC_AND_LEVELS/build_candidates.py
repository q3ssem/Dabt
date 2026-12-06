"""Write review-only level data. No production driver or player-visible answer."""
from pathlib import Path
import json
p=Path(__file__).parent

def write(id,obj):
    (p/f'{id}.json').write_text(json.dumps({'stationId':id,'status':'DESIGN_CANDIDATE','difficultyTarget':8,**obj},ensure_ascii=False,indent=2)+'\n')
write('ml10_07',{'horizon':8,'resources':{'L':'الرافعة','I':'منضدة الحبر','P':'منضدة الأختام'},'tasks':[
{'id':'A','label':'تهيئة الرافعة','duration':2,'resources':['L'],'fixedStart':0},
{'id':'B','label':'رفع الرقيمة','duration':3,'resources':['L']},
{'id':'C','label':'تهيئة الحبر','duration':2,'resources':['I']},
{'id':'D','label':'نسخ السجل','duration':2,'resources':['I']},
{'id':'E','label':'مطابقة الرقيمة','duration':1,'resources':['L','I']},
{'id':'F','label':'تهيئة الختم','duration':2,'resources':['P']},
{'id':'G','label':'ختم المحضر','duration':2,'resources':['P']},
{'id':'H','label':'إغلاق السجل','duration':1,'resources':['P'],'fixedEnd':8}],
'clues':[{'a':a,'b':b,'minStartDelta':lo,'maxStartDelta':hi,'text':txt} for a,b,lo,hi,txt in [
('G','H',2,2,'الإغلاق يبدأ فور انتهاء ختم المحضر.'),('E','H',1,1,'الإغلاق يبدأ فور انتهاء المطابقة.'),('F','B',1,1,'رفع الرقيمة يبدأ بعد بدء تهيئة الختم بوحدة.'),('D','G',1,1,'ختم المحضر يبدأ بعد بدء النسخ بوحدة.'),('C','F',1,1,'تهيئة الختم تبدأ بعد بدء الحبر بوحدة.'),('D','B',-1,-1,'رفع الرقيمة يبدأ قبل بدء النسخ بوحدة.'),('A','F',2,7,'لا تهيئة للختم قبل انتهاء تهيئة الرافعة.'),('C','D',2,7,'النسخ لا يبدأ قبل اكتمال تهيئة الحبر.'),('B','E',3,7,'المطابقة لا تبدأ قبل انتهاء رفع الرقيمة.'),('D','E',2,7,'المطابقة لا تبدأ قبل انتهاء النسخ.')]],'start':{}})
write('ml10_08',{'nodes':{'A':'منشأ أ','B':'منشأ ب','C':'منشأ ج','P':'مفترق ١','Q':'مفترق ٢','R':'مفترق ٣','X':'مأوى س','Y':'مأوى ص','Z':'مأوى ع'},'edges':[{'from':k[0],'to':k[1],'capacity':v} for k,v in {'AP':4,'AQ':5,'BP':5,'BR':4,'CQ':4,'CR':4,'PX':5,'PY':4,'QX':4,'QZ':4,'RY':5,'RZ':3}.items()], 'groups':[{'id':g,'origin':o,'size':w,'allowedShelters':list(s)} for g,o,w,s in [('a','A',4,'XY'),('b','A',2,'XZ'),('c','B',3,'XY'),('d','B',2,'YZ'),('e','C',3,'XZ')]],'shelters':{'X':4,'Y':5,'Z':5},'rules':['المجموعات لا تتجزأ.','السهم اتجاه مسموح، والسعة إجمالي من يُخصص للممر خلال خطة الإخلاء، لا عدد من يقف عليه لحظة واحدة.','يجب الوصول لمأوى مناسب دون تجاوز سعة أي ممر أو مأوى.','تغيير المسار يحرر حجز المسار السابق بالكامل.'],'start':{}})
# 09 relative archive dates are proposal only; not canonical dates. Documents may be composites; all references must predate the citing record.
records=[]
def add(id,claim,day,refs=(),root=None,selectable=False):
    records.append(dict(id=id,claim=claim,day=day,refs=list(refs),root=root,selectable=selectable))
# roots and intermediate provenance records: visible in index, not selectable as proof cards.
for id,claim,day,root in [('X1','X',3,'scribe'),('X2','X',4,'mechanic'),('Y1','Y',2,'shelter'),('Y2','Y',3,'route'),('Y3','Y',4,'inventory'),('Z1','Z',3,'captain_copy'),('Z2','Z',4,'reader')]:add(id,claim,day,root=root)
for id,claim,day,refs in [('L1','X',5,['X1']),('L2','X',6,['X2']),('L3','X',7,['L1','L2']),('M1','Y',5,['Y1','Y3']),('M2','Y',5,['Y2']),('M3','Y',6,['Y3']),('N1','Z',5,['Z1']),('N2','Z',6,['Z2']),('N3','Z',7,['N1','N2'])]:add(id,claim,day,refs)
for id,claim,day,refs in [('A','X',8,['L1']),('B','X',9,['L2']),('C','X',9,['L3']),('D','X',4,['L2']),('E','Y',7,['M1']),('F','Y',7,['M2']),('G','Y',8,['M3']),('H','Y',1,['Y1']),('I','Z',8,['N1']),('J','Z',9,['N2']),('K','Z',10,['N3']),('L','Z',3,['Z2'])]:add(id,claim,day,refs,selectable=True)
write('ml10_09',{'claims':{'X':{'label':'التعديل بعد اجتماع الكتبة','earliestDay':3},'Y':{'label':'الإخلاء كان منظمًا','earliestDay':2},'Z':{'label':'للرواية أكثر من أصل مستقل','earliestDay':3}},'records':records,'rules':['لكل ادعاء بطاقتان فقط من الوثائق القابلة للاختيار.','كل وثيقة وكل إحالة ضمن سلسلتها يجب ألا تسبق الحدث الذي تثبته، ويجب أن يكون المرجع أقدم من الوثيقة التي تنقل عنه.','تتبع الإحالات حتى الجذور، ولا تُعد وثيقتان مستقلتين إذا اشتركتا في أي جذر.','فهرس الجذور الوسيطة قرائن قراءة وليس بطاقات إثبات قابلة للسحب.','الأيام نسبية في نموذج المستوى، وليست تاريخًا قصصيًا معتمدًا.'],'start':{}})
