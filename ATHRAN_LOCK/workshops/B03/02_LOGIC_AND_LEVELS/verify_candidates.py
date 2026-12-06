"""Exhaustive design study. Not runtime, no host, not shipped to players."""
from itertools import product,combinations
from collections import Counter
from pathlib import Path
import json
P=Path(__file__).parent
load=lambda n:json.loads((P/f'ml10_{n}.json').read_text())

def schedule_errors(d,s,complete=True):
 t={x['id']:x for x in d['tasks']}; out=[]
 if not isinstance(s,dict) or any(k not in t or type(v) is not int for k,v in s.items()):return ['malformed']
 if complete and set(s)!=set(t):out.append('incomplete')
 for k,v in s.items():
  x=t[k]; end=v+x['duration']
  if not 0<=v<end<=d['horizon'] or ('fixedStart' in x and v!=x['fixedStart']) or ('fixedEnd' in x and end!=x['fixedEnd']):out.append('window:'+k)
 for a,b in combinations(s,2):
  if set(t[a]['resources'])&set(t[b]['resources']) and s[a]<s[b]+t[b]['duration'] and s[b]<s[a]+t[a]['duration']:out.append('resource:'+a+b)
 for c in d['clues']:
  a,b=c['a'],c['b']
  if a in s and b in s and not c['minStartDelta']<=s[b]-s[a]<=c['maxStartDelta']:out.append('clue:'+a+b)
 return out

def solve07(d):
 ts=d['tasks']; domains=[[x['fixedStart']] if 'fixedStart'in x else [x['fixedEnd']-x['duration']] if 'fixedEnd'in x else list(range(d['horizon']-x['duration']+1)) for x in ts]
 ids=[x['id'] for x in ts]; out=[]; total=0
 for v in product(*domains):
  total+=1;s=dict(zip(ids,v))
  if not schedule_errors(d,s):out.append(s)
 return total,out

def route_options(d):
 e={(x['from'],x['to']):x['capacity'] for x in d['edges']};out={}
 for g in d['groups']:
  paths=[]
  def walk(p):
   if p[-1] in d['shelters']:
    if p[-1] in g['allowedShelters'] and d['shelters'][p[-1]]>=g['size']:paths.append(p)
    return
   for (a,b),cap in e.items():
    if a==p[-1] and b not in p and cap>=g['size']:walk(p+[b])
  walk([g['origin']]);out[g['id']]=paths
 return out

def route_errors(d,s,complete=True):
 gs={g['id']:g for g in d['groups']};e={(x['from'],x['to']):x['capacity'] for x in d['edges']}; out=[];u=Counter();v=Counter()
 if not isinstance(s,dict) or any(k not in gs for k in s):return ['malformed']
 if complete and set(s)!=set(gs):out.append('incomplete')
 for k,p in s.items():
  g=gs[k];w=g['size']
  if not isinstance(p,list) or any(not isinstance(x,str) for x in p) or len(p)<1 or p[0]!=g['origin'] or len(set(p))!=len(p):out.append('invalid_path:'+k);continue
  if p[-1] in d['shelters']:
   if p[-1] not in g['allowedShelters']:out.append('shelter_type:'+k)
   v[p[-1]]+=w
  elif complete:out.append('unfinished:'+k)
  if any(a in d['shelters'] for a in p[:-1]):out.append('transit_shelter:'+k)
  for a,b in zip(p,p[1:]):
   if (a,b) not in e:out.append('missing_edge:'+a+b)
   else:u[a,b]+=w
 out += ['edge_capacity:'+a+b for (a,b),n in u.items() if n>e[a,b]]
 out += ['shelter_capacity:'+a for a,n in v.items() if n>d['shelters'][a]]
 return out

def solve08(d):
 opts=route_options(d);sol=[];total=0
 for vals in product(*opts.values()):
  total+=1;s=dict(zip(opts,vals))
  if not route_errors(d,s):sol.append(s)
 return total,sol

def provenance(d,id,claim,trail=()):
 docs={r['id']:r for r in d['records']}
 if id in trail:return None,'cycle:'+id
 r=docs.get(id)
 if not r or r['claim']!=claim:return None,'claim_or_missing:'+id
 if r['day']<d['claims'][claim]['earliestDay']:return None,'pre_event:'+id
 if r['root'] is not None:
  if r['refs']:return None,'root_has_refs:'+id
  return {r['root']},None
 if not r['refs']:return None,'no_source:'+id
 roots=set()
 for ref in r['refs']:
  if ref not in docs or docs[ref]['day']>=r['day']:return None,'date:'+id+'->'+ref
  sub,err=provenance(d,ref,claim,trail+(id,))
  if err:return None,err
  roots.update(sub)
 return roots,None

def evidence_errors(d,s,complete=True):
 docs={r['id']:r for r in d['records']};out=[]
 if not isinstance(s,dict) or any(k not in d['claims'] for k in s):return ['malformed']
 if complete and set(s)!=set(d['claims']):out.append('incomplete')
 for c,pair in s.items():
  if not isinstance(pair,list) or any(not isinstance(i,str) for i in pair) or len(pair)>2 or (complete and len(pair)!=2) or len(set(pair))!=len(pair):out.append('pair:'+c);continue
  roots=set()
  for id in pair:
   if id not in docs or not docs[id]['selectable']:out.append('not_selectable:'+id);continue
   r,e=provenance(d,id,c)
   if e:out.append(e);continue
   if roots&r:out.append('shared_root:'+id)
   roots.update(r)
 return out

def solve09(d):
 opts={c:[list(p) for p in combinations([r['id'] for r in d['records'] if r['selectable'] and r['claim']==c],2)] for c in d['claims']};sol=[];total=0
 for vals in product(*opts.values()):
  total+=1;s=dict(zip(opts,vals))
  if not evidence_errors(d,s):sol.append(s)
 return total,sol

def main():
 report={}
 for n,solver,errors in [('07',solve07,schedule_errors),('08',solve08,route_errors),('09',solve09,evidence_errors)]:
  d=load(n);total,sol=solver(d);assert sol and errors(d,d['start']);assert all(not errors(d,s) for s in sol);report[d['stationId']]={'enumerated':total,'legalSolutions':len(sol),'internalWitnesses':sol,'startRejected':True}
 out=P.parent/'09_TEST_REPORTS'/'design-enumeration.json';out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
 print(json.dumps({k:{x:v for x,v in r.items() if x!='internalWitnesses'} for k,r in report.items()},indent=2))
if __name__=='__main__':main()
