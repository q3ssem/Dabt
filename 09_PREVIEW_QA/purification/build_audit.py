"""QA only — size audit of a built deploy tree (counts every file; not Vercel's partial list).
Usage: python3 -I build_audit.py <build_dir> <out.json>"""
import sys,os,json,hashlib,collections,re
root=sys.argv[1];out=sys.argv[2]
KIND={'code':{'.js','.mjs','.css','.html','.htm'},'data':{'.json','.txt','.csv','.webmanifest','.xml'},'image':{'.png','.jpg','.jpeg','.webp','.gif','.svg','.avif','.ico'},'font':{'.woff','.woff2','.ttf','.otf'},'audio':{'.wav','.mp3','.ogg','.m4a','.aac','.flac'},'video':{'.mp4','.webm','.mov'}}
def kind(p):
    e=os.path.splitext(p)[1].lower()
    return next((k for k,v in KIND.items() if e in v),'other')
files=[]
for d,_,fs in os.walk(root):
    for f in fs:
        p=os.path.join(d,f);r=os.path.relpath(p,root);b=os.path.getsize(p)
        files.append({'path':r,'bytes':b,'kind':kind(r),'world':r.split('/')[0] if '/' in r else '(root)','sha256':hashlib.sha256(open(p,'rb').read()).hexdigest()})
tot=sum(f['bytes'] for f in files)
agg=lambda key:{k:{'files':len(v),'bytes':sum(x['bytes'] for x in v)} for k,v in sorted(collections.defaultdict(list,{}).items())}
def group(key):
    g=collections.defaultdict(lambda:{'files':0,'bytes':0})
    for f in files:g[key(f)]['files']+=1;g[key(f)]['bytes']+=f['bytes']
    return dict(sorted(g.items(),key=lambda x:-x[1]['bytes']))
by_sha=collections.defaultdict(list)
for f in files:by_sha[f['sha256']].append(f)
dups=[{'sha256':h,'bytes_each':v[0]['bytes'],'copies':len(v),'extra_bytes':v[0]['bytes']*(len(v)-1),'paths':[x['path'] for x in v]} for h,v in by_sha.items() if len(v)>1]
dups.sort(key=lambda x:-x['extra_bytes'])
# reference scan: a file counts as referenced if its basename appears in any code/data file of the build
text=''.join(open(os.path.join(root,f['path']),encoding='utf-8',errors='ignore').read() for f in files if f['kind'] in('code','data'))
unref=[f for f in files if f['kind'] in('image','audio','font','video') and os.path.basename(f['path']) not in text]
asset_dir=group(lambda f:'/'.join(f['path'].split('/')[:3]) if f['kind'] in('image','audio','font','video') else None)
asset_dir.pop(None,None)
res={'build_dir':root,'total_bytes':tot,'total_MB':round(tot/1048576,2),'files':len(files),
 'by_world':group(lambda f:f['world']),'by_kind':group(lambda f:f['kind']),
 'by_extension':group(lambda f:os.path.splitext(f['path'])[1].lower() or '(none)'),
 'top20_files':[{k:f[k] for k in('path','bytes','kind')} for f in sorted(files,key=lambda x:-x['bytes'])[:20]],
 'top_asset_groups':dict(list(asset_dir.items())[:20]),
 'duplicates':{'groups':len(dups),'extra_files':sum(d['copies']-1 for d in dups),'extra_bytes':sum(d['extra_bytes'] for d in dups),'top':dups[:25]},
 'unreferenced_by_name_candidates':{'files':len(unref),'bytes':sum(f['bytes'] for f in unref),'note':'basename not found in any shipped code/data file; candidates only, not proof of non-use (names may be built at runtime)','top':[{k:f[k] for k in('path','bytes')} for f in sorted(unref,key=lambda x:-x['bytes'])[:40]]}}
json.dump(res,open(out,'w'),ensure_ascii=False,indent=1)
print(res['total_MB'],res['files'],json.dumps(res['by_kind']),res['duplicates']['groups'],res['duplicates']['extra_bytes'],res['unreferenced_by_name_candidates']['files'],res['unreferenced_by_name_candidates']['bytes'])
