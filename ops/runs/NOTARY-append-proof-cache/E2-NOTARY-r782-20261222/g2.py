import hashlib,json
from collections import Counter
C=Counter()
def H(t,b):
 C['hash']+=1; return hashlib.sha256(bytes([t])+b).digest()
def split(n): return 1<<((n-1).bit_length()-1)
def root(xs):
 C['root_call']+=1
 if len(xs)==1:return H(0,xs[0])
 k=split(len(xs));return H(1,root(xs[:k])+root(xs[k:]))
def sub(m,xs,b=True):
 C['consistency_generate']+=1
 if m==len(xs):return [] if b else [root(xs)]
 k=split(len(xs))
 return sub(m,xs[:k],b)+[root(xs[k:])] if m<=k else sub(m-k,xs[k:],False)+[root(xs[:k])]
def consistent(m,n,a,b,p):
 C['consistency_verify']+=1
 if not 0<m<n or not p:return False
 p=([a]+p) if m&(m-1)==0 else p
 f,s=m-1,n-1
 while f&1:C['shift']+=1;f>>=1;s>>=1
 x=y=p[0]
 for z in p[1:]:
  C['proof_node']+=1
  if not s:return False
  if f&1 or f==s:
   x=H(1,z+x);y=H(1,z+y)
   while f and not f&1:C['shift']+=1;f>>=1;s>>=1
  else:y=H(1,y+z)
  f>>=1;s>>=1
 C['compare']+=2;return s==0 and x==a and y==b
# Absolute sibling intervals, bottom-up, independent of hashes.
def ranges(i,lo,hi):
 C['range_call']+=1
 if hi-lo==1:return []
 k=lo+split(hi-lo)
 return ranges(i,lo,k)+[(k,hi)] if i<k else ranges(i,k,hi)+[(lo,k)]
def incl(x,i,n,path,a):
 C['inclusion_verify']+=1
 if not 0<=i<n:return False
 f,s=i,n-1;r=H(0,x)
 for z in path:
  C['proof_node']+=1
  if not s:return False
  if f&1 or f==s:
   r=H(1,z+r)
   while f and not f&1:C['shift']+=1;f>>=1;s>>=1
  else:r=H(1,r+z)
  f>>=1;s>>=1
 C['compare']+=1;return s==0 and r==a
def request(x,i,n,a,log,entries,expected_log='A'):
 C['binding']+=1
 if log!=expected_log or not 0<=i<n:return 'reject'
 rr=ranges(i,0,n)
 if any(k[0]!=log or k[1]!=a or k[2]!=n or k[3] not in rr for k in entries):return 'reject'
 p=[]
 for z in rr:
  C['lookup']+=1;k=(log,a,n,z)
  if k not in entries:return 'unknown'
  p.append(entries[k])
 return 'accept' if incl(x,i,n,p,a) else 'reject'
def corrupt(b):return bytes([b[0]^1])+b[1:]
rows=[];controls=[];reuse=[]
def check(label,actual,expected,fixture,transition):
 C['control']+=1;controls.append([fixture,transition,label,actual,expected]);assert actual==expected,(label,actual,expected)
for fixture in ('unique','repeated'):
 xs=[(f'leaf-{i:02d}' if fixture=='unique' else f'leaf-{i%3:02d}').encode() for i in range(16)]
 for m,n in zip((4,5,7,8,9),(5,7,8,9,16)):
  t=[m,n];a,b=root(xs[:m]),root(xs[:n]);p=sub(m,xs[:n]);ok=consistent(m,n,a,b,p)
  check('honest consistency',ok,True,fixture,t)
  for label,q in [('corrupt proof',[corrupt(p[0])]+p[1:]),('truncated proof',p[:-1]),('extended proof',p+[p[0]])]:check(label,consistent(m,n,a,b,q),False,fixture,t)
  check('wrong old root',consistent(m,n,corrupt(a),b,p),False,fixture,t)
  check('wrong new root',consistent(m,n,a,corrupt(b),p),False,fixture,t)
  changed=list(xs[:n]);changed[0]=b'changed';check('rewritten prefix',consistent(m,n,a,root(changed),sub(m,changed)),False,fixture,t)
  rows.append(dict(fixture=fixture,transition=t,old=a.hex(),new=b.hex(),proof=[z.hex() for z in p],verified=ok))
  oldrr=ranges(0,0,m);newrr=ranges(0,0,n)
  old={("A",a,m,z):root(xs[z[0]:z[1]]) for z in oldrr}
  assert request(xs[0],0,m,a,'A',old)=='accept'
  fresh={('A',b,n,z):root(xs[z[0]:z[1]]) for z in newrr}
  # Gate on consistency, preserve exact absolute range, reconstruct fresh root.
  mixed={}; reused=0
  for z in newrr:
   C['lookup']+=1;k=('A',a,m,z)
   if ok and k in old:mixed['A',b,n,z]=old[k];reused+=1
   else:mixed['A',b,n,z]=fresh['A',b,n,z]
  check('honest mixed reuse',request(xs[0],0,n,b,'A',mixed),'accept',fixture,t)
  reuse.append([fixture,t,reused,len(newrr)])
  k=next(iter(mixed));bad=dict(mixed);bad[k]=corrupt(bad[k]);missing=dict(mixed);del missing[k]
  check('poisoned hash',request(xs[0],0,n,b,'A',bad),'reject',fixture,t)
  check('unavailable node',request(xs[0],0,n,b,'A',missing),'unknown',fixture,t)
  check('wrong log',request(xs[0],0,n,b,'B',mixed),'reject',fixture,t)
  check('stale head/size binding',request(xs[0],0,n,b,'A',old),'reject',fixture,t)
  check('wrong leaf',request(b'wrong',0,n,b,'A',mixed),'reject',fixture,t)
  check('out of range index',request(xs[0],n,n,b,'A',mixed),'reject',fixture,t)
  check('wrong root binding',request(xs[0],0,n,corrupt(b),'A',mixed),'reject',fixture,t)
  # Mislabel a stale node from a different absolute range when available.
  stale=next((z for z in oldrr if z not in newrr),None)
  if stale is not None:
   target=next(z for z in newrr if z not in oldrr);bad=dict(mixed);bad['A',b,n,target]=old['A',a,m,stale]
   check('changed-range stale hash',request(xs[0],0,n,b,'A',bad),'reject',fixture,t)
  if len(newrr)>1:
   k,l=list(mixed)[:2];bad=dict(mixed);bad[k],bad[l]=bad[l],bad[k]
   if mixed[k]!=mixed[l]:check('swapped unequal path nodes',request(xs[0],0,n,b,'A',bad),'reject',fixture,t)
  if fixture=='unique':check('wrong legal index',request(xs[0],1,n,b,'A',mixed),'reject',fixture,t)
assert sum(C.values())<=40000
print(json.dumps(dict(rows=rows,controls=controls,reuse=reuse,cost=dict(C),named_operations=sum(C.values())),separators=(',',':')))
