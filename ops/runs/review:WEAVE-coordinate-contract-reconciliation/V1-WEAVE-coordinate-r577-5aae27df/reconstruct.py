import itertools,json

def edges(n,cycle,regime):
    pairs=sorted([(i,i+1) for i in range(n-1)]+([(0,n-1)] if cycle else []))
    return [(u,v,(-1)**j*(1 if regime=='unit' else 1+j%3)) for j,(u,v) in enumerate(pairs)]
def pack(a,msb):
    return sum(b<<(len(a)-1-i if msb else i) for i,b in enumerate(a))
def unpack(a,n,msb):
    if not 0<=a<2**n: raise ValueError('width')
    return tuple((a>>(n-1-i if msb else i))&1 for i in range(n))
def energy(a,es):return sum(w*(1-2*a[u])*(1-2*a[v]) for u,v,w in es)
def oracle(x,y,es):
    n=len(x); d=tuple(i for i in range(n) if x[i]!=y[i]); initial=energy(x,es)+energy(y,es)
    k=sum(w*(1-2*x[u])*(1-2*x[v]) for u,v,w in es if u in d and v in d)
    out=[]; geometry=[]
    for b in itertools.product((0,1),repeat=len(d)):
        m=tuple(int(i in {j for j,flag in zip(d,b) if flag}) for i in range(n))
        xx=tuple(a^c for a,c in zip(x,m)); yy=tuple(a^c for a,c in zip(y,m))
        if energy(xx,es)+energy(yy,es)==initial:out.append(m)
        if all(m[u]==m[v] for u,v,w in es if u in d and v in d):geometry.append(m)
    return k,initial,set(out),set(geometry)
rows=[]
for n,regime in [(6,'unit'),(12,'mixed')]:
    es=edges(n,True,regime);x=(0,)*n;y=tuple(int(i<n//2) for i in range(n));
    orig=oracle(x,y,es); a,b=pack(x,True),pack(y,True)
    lsb=oracle(unpack(pack(x,False),n,False),unpack(pack(y,False),n,False),es)
    wrong=oracle(unpack(a,n,False),unpack(b,n,False),es)
    reflected=oracle(unpack(a,n,False),unpack(b,n,False),[(n-1-u,n-1-v,w) for u,v,w in es]);
    assert orig==lsb
    assert reflected[:2]==orig[:2] and {m[::-1] for m in reflected[2]}==orig[2] and {m[::-1] for m in reflected[3]}==orig[3]
    for m in orig[2]:
        assert pack(m,True)^a==pack(tuple(i^j for i,j in zip(m,x)),True)
        assert pack(m,False)^pack(x,False)==pack(tuple(i^j for i,j in zip(m,x)),False)
        xx=tuple(i^j for i,j in zip(x,m));yy=tuple(i^j for i,j in zip(y,m));rev=oracle(xx,yy,es)[2];assert len(rev)==len(orig[2]) and m in rev;assert {tuple(i^j for i,j in zip(m,q)) for q in rev}==orig[2]
    rows.append(dict(n=n,regime=regime,edges=es,msb=[a,b],lsb=[pack(x,False),pack(y,False)],correct=dict(K=orig[0],energy=orig[1],Z=len(orig[2]),geometry=len(orig[3])),wrong=dict(K=wrong[0],energy=wrong[1],Z=len(wrong[2]),geometry=len(wrong[3])),reflected=dict(K=reflected[0],energy=reflected[1],Z=len(reflected[2]),geometry=len(reflected[3]))))
try:unpack(16,4,True);raise AssertionError('width not rejected')
except ValueError:pass
print(json.dumps(rows,indent=2))
