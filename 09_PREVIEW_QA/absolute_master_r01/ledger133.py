"""Build the 133-item ledger for the unified review from the base match + test evidence (no hand-written outcomes)."""
import json,csv,sys,os
base=json.load(open('/tmp/ledger_base.json'))
E='/home/claude/evidence'
sw={b:json.load(open(f'{E}/grid/sweep_{b}.json')) for b in ['chromium','webkit']}
acc={b:{l.split()[0]:l.split()[1] for l in open(f'{E}/u3/{b}/progress.txt') if l.strip() and l.split()[0]!='DONE' and 'PASS' in l} for b in ['chromium','webkit']}
ng={b:json.load(open(f'{E}/u3/ng_{b}_result.json')) if os.path.exists(f'{E}/u3/ng_{b}_result.json') else None for b in ['chromium','webkit']}
lock={b:json.load(open(f'{E}/grid/lock_{b}.json')) if os.path.exists(f'{E}/grid/lock_{b}.json') else None for b in ['chromium','webkit']}
PROT={'P06':('protected','OWNER_PROTECTED (مجمد): ظاهر كما في GOLDEN بقرار المالك 18-12؛ مستبعد من اختبار اللعب والحفظ'),
 'P73':('conflict','OWNER_REVIEW_HOLD في سجل الحماية، ومفعّل في GOLDEN؛ تعارض غير محسوم — لا يُحسب PASS'),
 'P75':('conflict','OWNER_REVIEW_HOLD في سجل الحماية، ومفعّل في GOLDEN؛ تعارض غير محسوم — لا يُحسب PASS'),
 'P76':('conflict','OWNER_REVIEW_HOLD في سجل الحماية، ومفعّل في GOLDEN؛ تعارض غير محسوم — لا يُحسب PASS'),
 'P77':('conflict','OWNER_REVIEW_HOLD في سجل الحماية، ومفعّل في GOLDEN؛ تعارض غير محسوم — لا يُحسب PASS'),
 'NG21':('protected','محمية: غير مربوطة في المختبر، غير معروضة'),'NG23':('protected','محمية: غير مربوطة في المختبر، غير معروضة'),
 'P05':('review','مسار مراجعة مستقل pz_lever_review خارج الكتالوج؛ 3/3 مراحل مختبرة في 690faacd')}
rows=[]
for b in base:
  i,key=b['id'],b['key'];row={'id':i,'name':b['name'],'key':key,'grid_section':b['grid_section'],'stages':b['stages']}
  t={}
  for br in ['chromium','webkit']:
    c=sw[br]['cards'].get(key) or {}
    t[br]={'card_open':c.get('open_ok'),'moves_saved':c.get('saved'),'reopen_online':c.get('reopen_online'),'reopen_offline':c.get('reopen_offline'),'save_kept_online':c.get('save_kept_online'),'save_kept_offline':c.get('save_kept_offline'),'win_save_reopen':acc[br].get(key)=='PASS' if key in acc[br] else None}
    if b['grid_section']=='brain' and ng[br] and key in ng[br]['games']:t[br]['ng_round_saved_reopen']=ng[br]['games'][key].get('reopen_matches')
  row['tests']=t
  if i in PROT:row['status'],row['reason']=PROT[i]
  else:
    ok=all(t[br]['card_open'] and t[br]['reopen_online'] and t[br]['reopen_offline'] for br in t)
    row['status']='works_tested' if ok else 'needs_review'
    row['reason']='; '.join(filter(None,[
      'فوز+حفظ+إعادة فتح أونلاين/أوفلاين' if all(t[br].get('win_save_reopen') for br in t) else '',
      'جولة NG محفوظة بعد الإغلاق' if all(t[br].get('ng_round_saved_reopen') for br in t) else '',
      'حركات محفوظة وباقية بعد الإغلاق' if all(t[br].get('save_kept_offline') for br in t) else ('لم تُسجّل حركة بالنقر العام (الفوز غير مختبر)' if b['grid_section']!='brain' and not all(t[br].get('moves_saved') for br in t) else ''),
      'فتح من المكتبة + إعادة فتح أونلاين/أوفلاين' if ok else 'فشل فحص: '+json.dumps({br:{k:v for k,v in t[br].items() if v is False} for br in t},ensure_ascii=False)]))
  rows.append(row)
json.dump(rows,open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
with open(sys.argv[2],'w',newline='',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(['المعرّف','الاسم','مفتاح التشغيل','القسم','المراحل','الحالة','السبب'])
  for r in rows:w.writerow([r['id'],r['name'],r['key'],r['grid_section'] or '',r['stages'] or '',r['status'],r['reason']])
import collections;print(collections.Counter(r['status'] for r in rows));print([ (r['id'],r['reason'][:150]) for r in rows if r['status']=='needs_review'])
