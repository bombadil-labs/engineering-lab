"""Independent nominal census; Python 3 + mpmath. No author code imported."""
from itertools import product, combinations
from mpmath import iv
import json
iv.dps=50
D=iv.pi/2; g=iv.mpf('0.05'); w=iv.mpf('0.40'); omega2=D*D+g*g

def step(age):
    if age<=0:return iv.mpf(0)
    t=iv.mpf(age)
    return (1-iv.exp(-g*t)*(iv.cos(D*t)+g*iv.sin(D*t)/D))/omega2

def weight(T,i):
    # Decimal input times represented exactly as integer tenths.
    return (step((iv.mpf(T)-10*i)/10)-step((iv.mpf(T)-10*i-4)/10))/w

weights={T:[weight(T,i) for i in range(4)] for T in (15,45)}
words=list(product((1,-1),repeat=4))
def name(x):return ''.join('A' if z==1 else 'B' for z in x)
def label(x):return (int(x[0]==x[3]),int(x[1]==x[2]))
def read(T,x):return sum((a*b for a,b in zip(x,weights[T])),iv.mpf(0))
def code(x,b):
    n=2**b
    # Certify the *entire* interval lies in exactly one bin; strict at internal edges.
    for k in range(n):
        lo=iv.mpf(-4)+iv.mpf(8)*k/n; hi=iv.mpf(-4)+iv.mpf(8)*(k+1)/n
        if (k==0 or x.a>lo) and (k==n-1 or x.b<hi):return k
    raise AssertionError(f'uncertified bin: {x}')
rows=[]
for B in (2,4,6):
    for times in ((45,),(15,45)):
        bins={}
        for x in words:
            c=tuple(code(read(T,x),B//len(times)) for T in times)
            bins.setdefault(c,[]).append((name(x),label(x)))
        collisions=[(c,a,b) for c,items in bins.items() for a,b in combinations(items,2) if a[1]!=b[1]]
        assert collisions
        rows.append(dict(B=B,times=times,conflicting_buckets=sum(len({a[1] for a in v})>1 for v in bins.values()),witness=collisions[0],buckets={str(k):v for k,v in bins.items()}))
assert len(set(map(label,words)))==4
assert all(label(x)==label(tuple(-z for z in x)) for x in words)
print(json.dumps(dict(weights={str(k):[str(x) for x in v] for k,v in weights.items()},rows=rows,certified_word_interfaces=96),indent=2))
# Independently check the twelve stored corner trajectories, transcribed from
# the exact target results.json. Tuples: word, g*100, f*100, sign strings for
# start/read/reset/noise coordinates. Code checks do not use stored intervals.
C=[(2,1,(1,), [('BABB',4,99,'+-++','--','-+','-+'),('AAAB',4,99,'--++','-+','++','-+')]),
   (2,2,(1,0), [('AAAB',4,99,'+---','+-','-+','+-'),('AABB',4,99,'++++','--','--','--')]),
   (4,1,(6,), [('BBAB',4,101,'---+','-+','--','--'),('AABB',4,99,'++++','--','--','--')]),
   (4,2,(2,1), [('AAAB',4,99,'+---','+-','-+','++'),('AABB',4,99,'++++','--','--','--')]),
   (6,1,(28,), [('BBAB',6,99,'+++-','--','--','--'),('BAAA',4,99,'---+','--','--','--')]),
   (6,2,(4,4), [('AABA',6,101,'-+--','--','+-','--'),('ABBB',4,99,'++--','--','-+','+-')])]
def signs(s,m):return [iv.mpf(m)*(1 if a=='+' else -1) for a in s]
def corner(row):
    word,gg,ff,ss,rr,zz,nn=row
    gamma=iv.mpf(gg)/100; o2=omega2*(iv.mpf(ff)/100)**2; d=iv.sqrt(o2-gamma**2)
    s=signs(ss,'.02'); r=signs(rr,'.02'); z=signs(zz,'.005'); n=signs(nn,'.02')
    def integ(age):
        if age.b<=0:return iv.mpf(0)
        assert age.a>0
        return (1-iv.exp(-gamma*age)*(iv.cos(d*age)+gamma*iv.sin(d*age)/d))/o2
    vals=[]
    for j,T0 in enumerate(('1.5','4.5')):
        T=iv.mpf(T0)+r[j]; u=T+iv.mpf('.25')
        x=sum(((1 if a=='A' else -1)*(integ(T-i-s[i])-integ(T-i-s[i]-w))/w for i,a in enumerate(word)),iv.mpf(0))
        x+=iv.exp(-gamma*u)*((iv.cos(d*u)+gamma*iv.sin(d*u)/d)*z[0]+iv.sin(d*u)/d*z[1])+n[j]*iv.mpf('1.5522414956406942')
        vals.append(x)
    assert 1+s[1]+w<iv.mpf('1.5')+r[0]<2+s[2]
    assert 3+s[3]+w<iv.mpf('4.5')+r[1]
    return vals
checks=[]
for B,N,c,rs in C:
    assert label(tuple(1 if a=='A' else -1 for a in rs[0][0]))!=label(tuple(1 if a=='A' else -1 for a in rs[1][0]))
    for row in rs:
        vals=corner(row)
        assert tuple(code(x,B//N) for x in (vals if N==2 else vals[1:]))==c
        checks.append(dict(B=B,reads=N,word=row[0],code=c,intervals=list(map(str,vals))))
print(json.dumps(dict(corner_trajectories=len(checks),checks=checks),indent=2))
