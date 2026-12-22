import hashlib,json
from collections import Counter
S=(4,5,7,8,9,16)
TOTAL=Counter()
def H(t,b):return hashlib.sha256(bytes([t])+b).digest()
def split(n):return 1<<((n-1).bit_length()-1)
def tree(xs,lo=0):
 if len(xs)==1:return {(lo,lo+1):H(0,xs[0])}
 k=split(len(xs));a=tree(xs[:k],lo);b=tree(xs[k:],lo+k);return {**a,**b,(lo,lo+len(xs)):H(1,a[lo,lo+k]+b[lo+k,lo+len(xs)])}
def stackroot(xs,c):
 st=[]
 for i,x in enumerate(xs):
  st.append(H(0,x));c['client_hash']+=1;j=i
  while j&1: b=st.pop();a=st.pop();st.append(H(1,a+b));c['client_hash']+=1;j>>=1
 while len(st)>1:b=st.pop();a=st.pop();st.append(H(1,a+b));c['client_hash']+=1
 return st[0]
def ranges(i,lo,hi,c):
 c['client_other']+=1
 if hi-lo==1:return []
 k=lo+split(hi-lo)
 return ranges(i,lo,k,c)+[(k,hi)] if i<k else ranges(i,k,hi,c)+[(lo,k)]
def sub(m,lo,hi,t,b=True):
 if m==hi-lo:return [] if b else [t[lo,hi]]
 k=lo+split(hi-lo)
 return sub(m,lo,k,t,b)+[t[k,hi]] if m<=k-lo else sub(m-(k-lo),k,hi,t,False)+[t[lo,k]]
def hclient(t,b,c):c['client_hash']+=1;return H(t,b)
def consistent(m,n,a,b,p,c):
 c['client_other']+=1
 if not 0<m<n or not p:return False
 p=([a]+p) if m&(m-1)==0 else p
 f,s=m-1,n-1
 while f&1:c['client_other']+=1;f>>=1;s>>=1
 x=y=p[0]
 for z in p[1:]:
  c['client_other']+=1
  if not s:return False
  if f&1 or f==s:
   x=hclient(1,z+x,c);y=hclient(1,z+y,c)
   while f and not f&1:c['client_other']+=1;f>>=1;s>>=1
  else:y=hclient(1,y+z,c)
  f>>=1;s>>=1
 c['client_other']+=2;return s==0 and x==a and y==b
def incl(x,i,n,path,a,c):
 c['client_other']+=1
 if not 0<=i<n:return False
 f,s=i,n-1;r=hclient(0,x,c)
 for z in path:
  c['client_other']+=1
  if not s:return False
  if f&1 or f==s:
   r=hclient(1,z+r,c)
   while f and not f&1:c['client_other']+=1;f>>=1;s>>=1
  else:r=hclient(1,r+z,c)
  f>>=1;s>>=1
 c['client_other']+=1;return s==0 and r==a
def fetch(c,items,req=1):
 c['requests']+=req;c['bytes']+=sum(map(len,items));c['server_reads']+=len(items)
def storage(cache,mirror):
 # Logical encoding: one-byte log label, 32-byte head, eight-byte size;
 # each cache record includes 16-byte range +32-byte hash. Shared binding header.
 return 41+48*len(cache)+sum(8+len(x) for x in mirror)
def prices(c,peak):
 return dict(traffic=c['bytes']+64*c['requests']+8*c['client_hash']+c['client_other']+c['server_reads']+peak/16,compute=c['bytes']+4*c['requests']+64*c['client_hash']+c['client_other']+c['server_reads']+peak/4)
def corrupt(x):return bytes([x[0]^1])+x[1:]
rows=[];summaries=[];controls=[];prep=[]
for fixture in ('unique','repeated'):
 xs=[(f'leaf-{i:02d}' if fixture=='unique' else f'leaf-{i%3:02d}').encode() for i in range(16)]
 ts={n:tree(xs[:n]) for n in S};roots={n:t[0,n] for n,t in ts.items()};prep.append({'fixture':fixture,'server_precompute_hashes':sum(len(t) for t in ts.values()),'server_precompute_digest_bytes':32*sum(len(t) for t in ts.values())})
 for n in S:assert stackroot(xs[:n],TOTAL)==roots[n]
 for workload in ('stationary','switching'):
  for arm in ('mirror','individual','cache_batch','cache_node'):
   c=Counter();cache={};mirror=[];m=0;old=None;peak=0;accepts=0;hits=0;misses=0
   for n in S:
    t=ts[n];a=roots[n];before=c.copy()
    if arm=='mirror':
     suffix=xs[m:n];fetch(c,suffix);mirror.extend(suffix);c['client_other']+=len(suffix)+1
     assert stackroot(mirror,c)==a # retained old verified prefix, no replacement
    elif m:
     p=sub(m,0,n,t);fetch(c,p);assert consistent(m,n,old,a,p,c)
     if arm.startswith('cache'):
      # All entries originated in verified paths; exact interval reuse allowed only after consistency.
      # Keep old ranges even if not current tree nodes; never use except exact requested interval.
      c['client_other']+=len(cache) # rebind header and inspect entries, immutable range keys
    peak=max(peak,storage(cache,mirror));rows.append(dict(fixture=fixture,workload=workload,arm=arm,n=n,event='head',delta=dict(c-before),retained=storage(cache,mirror)))
    queries=([0]*2 if workload=='stationary' else [0,n-1,n//2,1]*2)
    for i in queries:
     before=c.copy();rr=[];p=[];hit=0;missing=[]
     if arm=='mirror':
      c['client_other']+=2;x=mirror[i];ok=True
     else:
      rr=ranges(i,0,n,c);x=xs[i]
      if arm=='individual':p=[t[z] for z in rr];fetch(c,[x]+p)
      else:
       c['client_other']+=1 # exact current log/head/size binding header
       for z in rr:
        c['client_other']+=1
        if z in cache:hit+=1
        else:missing.append(z)
       fresh={z:t[z] for z in missing};fetch(c,[x]+list(fresh.values()),1 if arm=='cache_batch' else 1+len(missing));p=[cache[z] if z in cache else fresh[z] for z in rr];c['client_other']+=len(rr)
       hits+=hit;misses+=len(missing)
      ok=incl(x,i,n,p,a,c)
      if ok and arm.startswith('cache'):
       cache.update(fresh);c['client_other']+=len(fresh)
     assert ok and x==xs[i];TOTAL['oracle_checks']+=1;accepts+=1;peak=max(peak,storage(cache,mirror))
     rows.append(dict(fixture=fixture,workload=workload,arm=arm,n=n,event='query',index=i,accepted=ok,hits=hit,misses=len(missing),delta=dict(c-before),retained=storage(cache,mirror)))
    m=n;old=a
   TOTAL.update(c);summaries.append(dict(fixture=fixture,workload=workload,arm=arm,accepted=accepts,hits=hits,misses=misses,cost=dict(c),peak=peak,prices=prices(c,peak)))
 # Separate integrated negative controls, actual gate prevents reuse on invalid transition.
 for m,n in zip(S,S[1:]):
  t=ts[n];a=roots[m];b=roots[n];oldrr=ranges(0,0,m,TOTAL);oldcache={z:ts[m][z] for z in oldrr};assert incl(xs[0],0,m,list(oldcache.values()),a,TOTAL)
  p=sub(m,0,n,t);rr=ranges(0,0,n,TOTAL)
  for case in ('invalid_transition','missing','poison'):
   c=Counter();q=[corrupt(p[0])]+p[1:] if case=='invalid_transition' else p;fetch(c,q)
   if not consistent(m,n,a,b,q,c):status='reject';promoted=False
   else:
    promoted=True;missing=[z for z in rr if z not in oldcache];fresh={z:t[z] for z in missing};assert missing
    if case=='missing':del fresh[missing[0]]
    fetch(c,[xs[0]]+list(fresh.values()));c['client_other']+=len(rr)+1
    entries={**oldcache,**fresh}
    if case=='poison':entries[rr[0]]=corrupt(entries[rr[0]])
    status='unknown' if any(z not in entries for z in rr) else ('accept' if incl(xs[0],0,n,[entries[z] for z in rr],b,c) else 'reject')
   assert status==('unknown' if case=='missing' else 'reject') and (case!='invalid_transition' or not promoted)
   TOTAL.update(c);controls.append(dict(fixture=fixture,m=m,n=n,case=case,status=status,promoted=promoted,cost=dict(c)))
# Count every named logical operation; bytes count separately rather than as operations.
named=sum(v for k,v in TOTAL.items() if k!='bytes')+sum(p['server_precompute_hashes'] for p in prep)+len(rows)+len(controls)
assert named<=100000
print(json.dumps(dict(rows=rows,summaries=summaries,controls=controls,shared_server_preparation=prep,total=dict(TOTAL),named_operations=named),separators=(',',':')))
