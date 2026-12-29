# لرابط التجربة فقط: لوحات كل حوار في ملف واحد، فلا يتجاوز عدد الملفات حدّه
import json,os,base64,hashlib,re,collections
S='/tmp/new37/';D='games/rift/parts/show/art/';p=S+'games/rift/parts/show/show.mjs';a=json.load(open(S+'app.json'));F=a['files'];Z=dict(zip(F,a['sizes']));N=len(next(iter(F.values())));G=collections.defaultdict(dict)
for f in sorted(os.listdir(S+D)):
    if f.endswith('.webp'):i=f[:-5];G[re.sub(r'\d+$','',i)][i]=base64.b64encode(open(S+D+f,'rb').read()).decode();os.remove(S+D+f);F.pop(D+f);Z.pop(D+f)
os.makedirs(S+D+'pk')
def put(f):b=open(S+f,'rb').read();F[f]=hashlib.sha256(b).hexdigest()[:N];Z[f]=len(b)
for g,v in G.items():json.dump(v,open(S+D+f'pk/{g}.json','w'));put(D+f'pk/{g}.json')
s=open(p).read();x="i.src = new URL(`art/${id}.webp`, import.meta.url).href;";assert s.count(x)==1
s=s.replace(x,"i.src = await one(id);").replace("export const load = id","const pk = new Map(), one = async id => { const g = id.replace(/\\d+$/, ''); if (!pk.has(g)) { const q = fetch(new URL(`art/pk/${g}.json`, import.meta.url)).then(r => { if (!r.ok) throw Error(g); return r.json(); }); pk.set(g, q); q.catch(() => pk.delete(g)); if (pk.size > 6) pk.delete(pk.keys().next().value); } return 'data:image/webp;base64,' + (await pk.get(g))[id]; };\nexport const load = id",1);open(p,'w').write(s);put('games/rift/parts/show/show.mjs')
a['sizes']=[Z[f] for f in F];json.dump(a,open(S+'app.json','w'),ensure_ascii=False,separators=(',',':'));print(len(G),max(Z[D+f'pk/{g}.json'] for g in G)/1e6)
