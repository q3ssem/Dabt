"""QA only — narrative and audio inventory for the creative handover (counts what ships; no rewriting).
Usage: python3 -I story_audio_map.py <repo> <build> <out.json>"""
import sys,os,re,json,collections
R,B,OUT=sys.argv[1:4]
def walk(root,exts):
    for d,_,fs in os.walk(root):
        for f in fs:
            if os.path.splitext(f)[1].lower() in exts:yield os.path.join(d,f)
# characters named by puzzles (leader/hero fields in definitions and level data)
chars=collections.Counter();puzzles={}
for p in walk(os.path.join(R,'04_PUZZLES/dragonwar1'),{'.mjs','.json'}):
    if not re.search(r'/(definition\.mjs|level\.json)$',p):continue
    s=open(p,encoding='utf-8',errors='ignore').read()
    for k in ['leader','hero','guide','character']:
        for m in re.finditer(r'"?%s"?\s*:\s*["\']([^"\']{2,40})["\']'%k,s):chars[m.group(1)]+=1;puzzles.setdefault(m.group(1),set()).add(p.split('/')[-2])
# Athran dialogues (workshop dialogue files)
ath=[]
for p in walk(os.path.join(R,'ATHRAN_LOCK/workshops'),{'.js','.mjs','.json'}):
    if 'dialog' in p.lower() and '/qa/' not in p:
        s=open(p,encoding='utf-8',errors='ignore').read();ath.append({'file':os.path.relpath(p,R),'hero_fields':sorted(set(re.findall(r'hero\s*:\s*["\']([^"\']+)',s)))[:12],'lines':len(re.findall(r'[؀-ۿ]{3,}[^"\'`]{10,}',s))})
# audio: shipped files per world, and whether any shipped code names the file
code=''.join(open(p,encoding='utf-8',errors='ignore').read() for p in walk(B,{'.js','.mjs','.json','.html','.css'}))
aud=collections.defaultdict(lambda:{'files':0,'bytes':0,'named_in_code':0})
for p in walk(B,{'.wav','.mp3','.ogg','.m4a'}):
    w=os.path.relpath(p,B).split('/')[0];a=aud[w];a['files']+=1;a['bytes']+=os.path.getsize(p);a['named_in_code']+=os.path.basename(p) in code
res={'characters_named_in_puzzles':[{'name':k,'puzzles':len(puzzles[k]),'refs':v} for k,v in chars.most_common(40)],
 'athran_dialogue_files':ath,'audio_shipped_by_world':aud,
 'audio_missing':{'ATHRAN 20-22 (B07)':'12 effects, HOLD (ATHRAN_FINAL_LOCK/04_AUDIO/AUDIO_REMAINING_REQUIREMENTS.md)','ATHRAN 23-24':'no events defined'},
 'note':'named_in_code counts files whose name appears in shipped code; runtime-built names are not counted, so this is a lower bound of use'}
json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1,default=list)
print(len(res['characters_named_in_puzzles']),len(ath),{k:(v['files'],round(v['bytes']/1048576,1),v['named_in_code']) for k,v in aud.items()})
