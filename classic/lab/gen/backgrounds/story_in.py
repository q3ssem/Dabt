import re
S=open('/home/claude/work/dl3/meet/STORY_POLISH_AR.md',encoding='utf-8').read();S=S[S.index('## النص المقترح'):S.index('## سجل التغييرات')]
M={'هادئ':None,'حزين':'sad','دمعة':'tear','مذهول':'shock','غاضب':'angry','ابتسامة':'soft'};W={'الراوي':'N','ليان':'L','فادي':'F'}
ch=[[*map(lambda b:[(W[a],t.strip(),M.get(m)) for a,m,t in re.findall(r'- \*\*(\S+?)(?: \((\S+?)\))?:\*\* (.+)',b)],c.split('**بعد اللغز**'))] for c in re.split(r'### الفصل \d: .+',S)[1:]]
assert len(ch)==7
p='/home/claude/dabt/classic/lab/meet/story.mjs';s=open(p,encoding='utf-8').read()
# ما أبقيته أو عدّلته لأن اللعب يعتمد عليه
FIX={(1,0,4):'إن كنت هناك، فقف حيث أقول، وافتح لي الباب.',(3,0,4):'انظري إلى الميزان. إن رجحت كفة كثيرًا انغلق الشق. ننقل شيئًا بعد شيء.',(4,0,2):'هذه المرة نقرّر معًا. عندي خيط أحمر من سلة الخياطة.',(6,1,1):'ولم يكن فراغًا.',(6,1,4):'كوبك ما زال على الطاولة.',(2,0,1):'يمينكِ يساري. إذا التقى الضوآن عند الشق، قد أراكِ.',(1,0,3):'أعدّ خطواتها. أعرف هذا الطريق حتى في الظلام.'}
for (c,q,n),t in FIX.items(): w,_,m=ch[c][q][n]; ch[c][q][n]=(w,t,m)
L=lambda l:"[\n"+",\n".join("    ["+", ".join(["'%s'"%w,"'%s'"%t.replace("'","\\'")]+(["'%s'"%m] if m else []))+"]" for w,t,m in l)+"]"
i=s.index('export const CHAPTERS');j=s.index('export const MEMORY');b=s[i:j];parts=re.split(r'(?=  \{ name: )',b);assert len(parts)==8
old=len(re.findall(r"^    \['",b,re.M))
for k in range(7):
    head=parts[k+1][:parts[k+1].index('before: [')];parts[k+1]=head+'before: '+L(ch[k][0])+', after: '+L(ch[k][1])+' }'+(',\n' if k<6 else '\n];\n')
s=s[:i]+''.join(parts)+s[j:];open(p,'w',encoding='utf-8').write(s);print(old,len(re.findall(r"^    \['",s,re.M)))
