import itertools as I, json, collections as C
from collections import defaultdict, deque
L=C.Counter(); LIMIT=10_000_000
used=0
def charge(k,n=1):
 global used
 if used+n>LIMIT: raise RuntimeError('budget')
 used+=n; L[k]+=n

def fixtures(n,seed):
 x=seed
 def rnd():
  nonlocal x
  charge('rng'); x ^= (x<<13)&0xffffffff; x ^= x>>17; x ^= (x<<5)&0xffffffff; x &=0xffffffff; return x
 def sample(k,m):
  a=list(I.combinations(range(n),k)); charge('support_build',len(a)); m=min(m,len(a))
  for i in range(m):
   j=i+rnd()%(len(a)-i); a[i],a[j]=a[j],a[i]; charge('swap')
  return a[:m]
 b=sample(2,2*n); t=sample(3,n)
 u=[((i,),rnd()%5,False) for i in range(n)]; b=[(s,rnd()%5,False) for s in b]; t=[(s,rnd()%5,False) for s in t]
 p=([((0,1),0,True)] if seed%2==0 else [])+([((0,),0,True)] if seed==8 else [])
 return [(u+b+t[:k]+p,k,i) for i,k in enumerate([0,1,2,4,min(8,n)])]

def assignments(v):
 v=sorted(v)
 for b in I.product((0,1),repeat=len(v)):
  charge('assignment',1+len(v));yield dict(zip(v,b))

def normalize(rows):
 out=[]
 for s,w,p in rows:
  charge('normalize',len(s)+1);out.append((tuple(sorted(i for i,c in C.Counter(s).items() if c%2)),w,p))
 return out

def score(rows,z):
 val=0;bad=False
 for s,w,p in rows:
  charge('replay',1+len(s));v=sum(z[i] for i in s)%2
  if p and v: bad=True
  if not p:val+=w*v
 return None if bad else val

def brute(n,rows):
 best=None
 for x in assignments(range(1,n)):
  x[0]=1;v=score(rows,x)
  if v is not None and (best is None or v<best):best=v
 return best

def residual(rows,f,pen,agg):
 const=0;un=defaultdict(lambda:[0,0]);pairs=[];costs=defaultdict(lambda:[0,0]);
 for s,w,p in rows:
  charge('reduce',1+len(s)); w=pen if p else w; z=sum(f[i] for i in s if i in f)%2; rem=tuple(i for i in s if i not in f)
  if not rem:const+=w*z
  elif len(rem)==1:un[rem[0]][0]+=w*z;un[rem[0]][1]+=w*(1-z)
  elif len(rem)==2:
   if w:
    if agg:costs[rem][z]+=w # cost at xor 0 if z=1, at xor 1 if z=0; store by preferred xor z
    else:pairs.append((*rem,z,w))
  else:raise AssertionError('unhit triple')
 if agg:
  for (a,b),(w0,w1) in sorted(costs.items()):
   charge('aggregate');const+=min(w0,w1)
   if w0!=w1:pairs.append((a,b,int(w1>w0),abs(w0-w1)))
 return const,un,pairs

def balance(v,edges):
 adj=defaultdict(list); g={}; parent={}
 for a,b,s,w in edges:
  charge('gauge_edge');adj[a].append((b,s));adj[b].append((a,s))
 for root in sorted(v):
  if root in g:continue
  g[root]=0;parent[root]=None;q=deque([root])
  while q:
   a=q.popleft()
   for b,s in sorted(adj[a]):
    charge('gauge_visit')
    if b not in g:g[b]=g[a]^s;parent[b]=a;q.append(b)
    elif g[b]!=(g[a]^s):
     aa=[];bb=[];u=a;z=b
     while u is not None:charge('cycle');aa.append(u);u=parent[u]
     while z is not None:charge('cycle');bb.append(z);z=parent[z]
     l=next(i for i in aa if i in bb); cyc=aa[:aa.index(l)+1]+bb[:bb.index(l)]
     return None,(a,b),cyc
 return g,None,None

def cut(v,const,un,edges,g):
 # y=x xor g, source side y=0. directed capacities represent unary and symmetric pair penalties.
 S=-1;T=-2;cap=defaultdict(lambda:defaultdict(int))
 def add(a,b,c):
  charge('cut_build');cap[a][b]+=c;cap[b][a]+=0
 for i in v:
  c0,c1=un[i][g[i]],un[i][g[i]^1];add(S,i,c1);add(i,T,c0)
 for a,b,s,w in edges:
  assert g[a]^g[b]==s;add(a,b,w);add(b,a,w)
 flow=0
 while True:
  par={S:None};q=deque([S]);
  while q and T not in par:
   a=q.popleft()
   for b,c in cap[a].items():
    charge('cut_visit')
    if c>0 and b not in par:par[b]=a;q.append(b)
  if T not in par:break
  u=T;d=10**9
  while u!=S:charge('augment');a=par[u];d=min(d,cap[a][u]);u=a
  u=T
  while u!=S:charge('augment');a=par[u];cap[a][u]-=d;cap[u][a]+=d;u=a
  flow+=d
 return const+flow,{i:(0 if i in par else 1)^g[i] for i in v}

def solve(n,rows,arm):
 pen=1+sum(w for s,w,p in rows if not p);charge('penalty',len(rows));free=set(range(1,n));tr=[set(s)&free for s,w,p in rows if len(set(s)&free)==3]; H=set()
 if arm=='B':
  for s,w,p in rows:
   if len(s)==3:charge('hitting',len(s));H|=(set(s)&free)
 else:
  while tr:
   charge('hitting',sum(len(s) for s in tr));counts=C.Counter(i for s in tr for i in s);i=min(counts,key=lambda i:(-counts[i],i));H.add(i);tr=[s for s in tr if i not in s]
 best=None; leaves=0;frust=0; maxh=0
 def leaf(f,agg):
  nonlocal best,leaves,frust
  v=free-f.keys();c,u,e=residual(rows,f,pen,agg);g,conf,cyc=balance(v,e)
  if g is None:
   frust+=1;assert arm in ('C','D');
   for d in assignments(conf):leaf(f|d,agg)
   return
  leaves+=1;val,x=cut(v,c,u,e,g);z=f|x;orig=score(rows,z)
  if orig is None:assert val>=pen
  else:
   assert val==orig and val<pen
   if best is None or orig<best:best=orig
 for initial in assignments(H):
  f=initial|{0:1}
  if arm=='E':
   v=free-f.keys();_,_,e=residual(rows,f,pen,True);D=set()
   while True:
    g,conf,cyc=balance(v-D,[r for r in e if r[0] not in D and r[1] not in D]);charge('deletion_filter',len(e))
    if g is not None:break
    frust+=1;D.add(min(cyc))
   maxh=max(maxh,len(D))
   for d in assignments(D):leaf(f|d,True)
  else:leaf(f,arm=='D')
 return best,leaves,frust,maxh

def run():
 records=[]; controls=[]
 def check(n,rows,label):
  rows=normalize(rows);before=used;a=brute(n,rows);result={}
  for arm in 'BCDE':
   st=used;v,l,f,h=solve(n,rows,arm);assert v==a,(label,arm,v,a);result[arm]={'value':v,'leaves':l,'frustration':f,'maxH':h,'charged':used-st}
  return {'label':label,'oracle':a,'arms':result,'charged':used-before}
 # anchor creates opposite signed parallel residual edges, equality cancellation, odd triangle, protected infeasibility.
 for n,rows,label in [(3,[((1,2),4,False),((0,1,2),4,False)],'parallel_equal'),(3,[((1,2),2,False),((0,1,2),5,False)],'parallel_unequal'),(4,[((0,1,2),1,False),((2,3),1,False),((1,3),1,False)],'odd_cycle'),(3,[((0,),0,True)],'protected_anchor'),(3,[((0,1,1),2,False),((2,2),0,True)],'xor_repeat'),(5,[((1,2,3),2,True),((0,1),3,False),((3,4),2,False)],'protected_triple')]:controls.append(check(n,rows,label))
 for n in (4,6,8):
  for seed in range(1,9):
   for rows,t,ordinal in fixtures(n,seed):records.append(check(n,rows,[n,seed,t,ordinal]))
 out={'controls':controls,'rows':records,'ledger':dict(L),'used':used,'scope':'n=4,6,8 prefix; no genuine geometry or author comparison; no equality contraction; independent logical counters not author ledger'}
 print(json.dumps(out,indent=2))
if __name__=='__main__':run()
