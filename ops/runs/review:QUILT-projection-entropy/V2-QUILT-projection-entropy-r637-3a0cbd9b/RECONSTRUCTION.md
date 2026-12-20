# V2 QUILT independent reconstruction checkpoint — 2026-12-20

Task review:QUILT-projection-entropy; attempt V2-QUILT-projection-entropy-r637-3a0cbd9b, generation 1. Immutable target 0a9541b3accc3cccb2606fe71298299b178840a4. Accepted admission r638, command ea2da5744d6025c5380599c631f217fe8af8ad48. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79. Cooperative invocation marker 3a0cbd9b-033e-4524-9c05-e628d0c1d510; physical invocation and effort unknown.

## Exposure and provenance

Used frozen E1 proposal b54c963a9a224800586a37095fd7bfccd9b06c74, queue metadata, and motivating SENSORS/ERASERS at 4580f74c2db4a830538eafd93ae7acf6caea122b. No target REPORT, RESULT, code, or author derivation opened for this checkpoint. Not a fresh context; contributors E1/E2, Neon 4 and director retained. V2/legacy aliases absent; no adopted prior V2 construction identified. General entropy knowledge and the problem statement were exposed. No reliance on oscillator solver or earlier proofs. This is a reconstruction, not a verdict.

## Exact check

For a multiset of N rows, let F(M)=product of c^c over positive counts projected onto mask M, with F(empty)=N^N. Then N*H(S|T)=log2(F(T)/F(S union T)). Factoring each positive count into primes yields the signed integer exponent vector for the rational argument. Equality of vectors is exact by unique factorization; no floating comparison is needed. A zero count contributes nothing. For N<=256 each un-reduced F is at most N^N (2049 bits at N=256). The two products of the vector's positive and negative exponents after cancellation are bounded by the original numerator and denominator, respectively.

Independent Python replay below uses a joint Counter and projected Counters; raw rows are only input schedule and exact product-ratio oracle. Eager arm keeps every nonempty mask; cache arm is two-entry LRU with T then S union T accesses; empty mask is analytic and not cached. At boundary queries use S from t=0 and t=63 respectively. Edits update existing projection counts, including cached ones, and do not change LRU order. This is a particular transparent cache/accounting convention, not a claim about the target's implementation or named-operation totals.

Actual local command: python /tmp/quilt_v2_reconstruct.py. The script (below, with comments omitted) ran successfully. Output columns d, N, workload (0 stationary, 1 alternating, 2 edit-heavy), exact arm-oracle checks, C hits, C misses:

```text
4 64 0 150 94 4
4 64 1 150 0 98
4 64 2 102 62 4
6 256 0 150 94 4
6 256 1 150 0 98
6 256 2 102 62 4
control 16 16 16
control 16 16 256
```

804 exact arm-oracle equalities across the six frozen workloads; final joint equals raw multiset in each. Alternating has zero hits under this specified ordering, a concrete negative control against unconditional caching benefit. Stationary/edit-heavy cache misses are four including two boundary queries. For the two 4-row control multisets, singleton ratios are 16 in both, joint ratios 16 vs 256 (H=1 vs H=2 bits). Hence singleton marginals cannot determine joint or corresponding conditional entropy. This is an impossibility witness, not execution of a singleton-only refusal path.

Scope limits: no malformed-input/refusal test yet; no target comparison, canonical byte or named cost reconciliation, cold/edit/verification cost accounting, or target operation cap certification. Small local standard-library check only, fixed d<=6/N<=256, 64 events per workload; no external compute or service. The independent replay does not count full primitive operations or measure peak memory, so do not claim complete target resource compliance. Next: compare exact submitted artifacts, reproduce decisive rejection/atomicity controls and audit end-to-end costs under their declared conventions, preserving disagreements.

## Replay source

```python
from collections import Counter, OrderedDict
from fractions import Fraction
from math import prod

def factors(n):
    f=Counter(); p=2
    while p*p<=n:
        while n%p==0: f[p]+=1; n//=p
        p+=1
    if n>1: f[n]+=1
    return f

def vector(num,den):
    z=Counter()
    for sign,counts in ((1,num),(-1,den)):
        for c in counts:
            if c:
                for p,e in factors(c).items(): z[p]+=sign*c*e
    return {p:e for p,e in z.items() if e}

def ratio(z):
    return Fraction(prod(p**e for p,e in z.items() if e>0),prod(p**(-e) for p,e in z.items() if e<0))

def project(j,m):
    a=Counter()
    for x,c in j.items():
        if c: a[x&m]+=c
    return a

def masks(d,w,t):
    return (1,2) if w==0 else ((1<<(t%d),1<<((t+1)%d)) if w==1 else ((1<<d)-2,1))

def arm(d,N,w):
    rows=[((17*i+3)^(i//3))%(1<<d) for i in range(N)]
    j=Counter(rows); B={m:project(j,m) for m in range(1,1<<d)}; C=OrderedDict(); hits=misses=0; checks=0
    def get(m,kind):
        nonlocal hits,misses
        if m==0: return [N]
        if kind==0: return project(j,m).values()
        if kind==1: return B[m].values()
        if m in C: hits+=1; C.move_to_end(m)
        else:
            misses+=1
            if len(C)==2: C.popitem(last=False)
            C[m]=project(j,m)
        return C[m].values()
    def query(s,t):
        nonlocal checks
        num=Counter(x&t for x in rows).values(); den=Counter(x&(s|t) for x in rows).values()
        oracle=Fraction(prod(c**c for c in num),prod(c**c for c in den))
        for kind in range(3):
            assert ratio(vector(list(get(t,kind)),list(get(s|t,kind))))==oracle
            checks+=1
    def edit(old,new):
        assert j[old]>0; j[old]-=1; j[new]+=1
        for cache in (B,C):
            for m,h in cache.items(): h[old&m]-=1; h[new&m]+=1
    query(masks(d,w,0)[0],0)
    for t in range(64):
        if t%(2 if w==2 else 4)==0:
            i=(37*t+11)%N; new=(13*t+7)%(1<<d); edit(rows[i],new); rows[i]=new
        else: query(*masks(d,w,t))
    query(masks(d,w,63)[0],0)
    assert j==Counter(rows)
    return checks,hits,misses

for d,N in ((4,64),(6,256)):
    for w in range(3): print(d,N,w,*arm(d,N,w))
for r in ([0,0,3,3],[0,1,2,3]):
    print('control',*[ratio(vector([4],Counter(x&m for x in r).values())) for m in (1,2,3)])
```
