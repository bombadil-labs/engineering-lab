# QUILT independent comparison — 2026-12-20

Verdict: narrowed (finite d4 result and declared mixed-unit tariff upheld; no wider performance or resource certification). Review target 0a9541b3accc3cccb2606fe71298299b178840a4, attempt V2-QUILT-projection-entropy-r637-3a0cbd9b, generation 1. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; trusted engineering main 4580f74c2db4a830538eafd93ae7acf6caea122b; canonical r641 c0842b2a6b00f56348bee886dd6926c4b450144c. Original claim r638 and reconstruction r639 receipts match exact original commands. Prior invocation terminal confirmed through scheduler history; current owner valid. Cooperative marker f1e722d6-8dc1-4ae5-ab83-26dcd3a1131f; first observed current scheduled start 2026-12-20T11:28:01Z; physical invocation identity and reasoning effort unknown.

## Independence and comparison

Original contributor lineage E1, E2, external:Neon-4, external:engineering-director retained; V2 not a material contributor or author. Persistent context and general entropy exposure disclosed; frozen proposal and queue inspected before r639 reconstruction. Only after accepted reconstruction was target REPORT/RESULT and author checkpoints inspected (ec8d9cf306b3e6dad0d35d40aab7129bc6f35825, 138295a20f0b27c6095c41477ae7cb7c921f1c3a, 73ebc8be511a8756b4990e7c1cf3806358e16d3d). No new experiment outside review. Prior reconstruction independently checked 804 arm/oracle comparisons across both sizes with its own cache convention; not an author d6 execution. Current independently written Python matched accounting audit uses full-mask direct joint alias, not prior reconstruction's redundant full-mask cache. This explains edit-heavy C hits/misses 32/2 rather than 62/4. No unexplained discrepancy.

Actual local command python /tmp/quilt_v2_compare.py ran twice (second version below adds verification accounting). 402 matched d4 arm-oracle equalities against exact rational raw-row counts. Python independently computes projections and counts named charges of author algorithms; not supplied JS replay nor measurement of Python operations. Verification cost derived from 64 exponent-slot checks, sum of absolute exponents plus one multiplication per nonzero slot and two cross-products. Source code inspection establishes integer/range/overlap checks precede state mutation, absent old rejected, no raw sidecar used in service access paths. Independent state checks rejected negative/out-of-range and absent tuple 0, overlap and malformed mask, also fractional tuple/mask, all with unchanged serialized state. These independently reproduced rejection checks do not claim author JS execution. Author's singleton stub is a refusal demonstration only, not a full update/entropy service. Prior exact witness establishes joint entropy 1 vs 2 bits despite same singleton marginals.

Observed output columns w (0 stationary, 1 alternating, 2 edit-heavy), arm, checks, hits, misses, service, serialization total, peak bytes, absent index, verification+product:
```text
0 A 50 0 98 13562 3516 51 0 12774
0 B 50 98 0 10525 44072 632 0 12774
0 C 50 94 4 9673 8965 131 0 12774
1 A 50 0 98 14092 3516 51 0 13160
1 B 50 98 0 11055 44072 632 0 13160
1 C 50 0 98 14379 9002 133 0 13160
2 A 34 0 34 8821 3530 52 0 8505
2 B 34 34 0 9297 44036 632 0 8505
2 C 34 32 2 7654 8991 133 0 8505
```
Every displayed service, verification and serialization total and peak matches the author table. A/B/C illustrative combined costs respectively 29852/67371/31412 stationary, 30768/68287/36541 alternating, 20856/61838/25150 edit-heavy. A wins all under this sum; C wins service only stationary/edit-heavy, loses alternating with zero hits. B wins service alternating and loses edit-heavy vs A. Do not equate mixed named operation and ASCII units to physical costs.

The reserved author ledger 900000 + 3*550000 = 2550000 leaves 450000. Dense d6 eager has 62 proper masks x 64 bins x at least 2 ASCII characters per bin (including separators/brackets) x 67 snapshots = 531712 before all other costs. The stop is justified for that dense matched audit and conservative reservation, not a universal barrier. Author reports 225177+232138+173919 charged units in corrected groups; oracle sort/control meter not independently replayed in full. Actual heap, native operation overhead, full metering and wall clock not certified; sampled bytes only. No d6 author experiment or general crossover. No author JS executed in this wake. Small local standard-library review; no external compute, paid service, or new control. Next justified question for director: packed audit under separate admission; preserve negative evidence and tariff distinctions.

## Exact replay source (comparison)
```python
from collections import Counter, OrderedDict
from math import prod
from fractions import Fraction
import json
N=64; M=16

def factor_cost(k):
    x=k;p=2;f=e=0
    while p<=x:
        f+=1
        while x%p==0:f+=1;e+=1;x//=p
        p+=1
    return f,e

def run(w,arm):
    raw=[((17*i+3)^(i//3))%M for i in range(N)]
    h=[raw.count(i) for i in range(M)];cache=OrderedDict();c=Counter(build=M,validate=N,write=N);hits=misses=0;peak=0;checks=0
    def projection(mask):
        c['build']+=M;c['scan']+=M;c['write']+=sum(n>0 for n in h)
        return [sum(n for i,n in enumerate(h) if i&mask==j) for j in range(M)]
    if arm=='B':
        for m in range(1,M-1):c['lookup']+=1;cache[m]=projection(m)
    def state():return json.dumps(dict(h=h,cache=list(cache.items())),separators=(',',':'))
    def sample():
        nonlocal peak
        s=state();c['serializeBytes']+=len(s);peak=max(peak,len(s));return s
    sample()
    def get(m):
        nonlocal hits,misses
        c['lookup']+=1
        if m==0:c['build']+=1;return [N]
        if m==M-1:return h
        if m in cache:
            hits+=1
            if arm=='C':c['lookup']+=2;cache.move_to_end(m)
            return cache[m]
        misses+=1;a=projection(m)
        if arm=='C':
            if len(cache)==2:c['evict']+=1;cache.popitem(last=False)
            c['lookup']+=1;cache[m]=a
        return a
    def edit(old,new):
        c['validate']+=5
        if type(old)!=int or type(new)!=int or not (0<=old<M and 0<=new<M) or h[old]==0:return False
        h[old]-=1;h[new]+=1;c['write']+=2
        for m,a in cache.items():c['lookup']+=1;c['write']+=2;a[old&m]-=1;a[new&m]+=1
        return True
    def query(s,t):
        nonlocal checks
        c['validate']+=5
        if type(s)!=int or type(t)!=int or not (0<=s<M and 0<=t<M) or s&t:return None
        a,b=get(t),get(s|t);c['build']+=N+1;c['scan']+=len(a)+len(b)
        for k in a+b:
            if k>1:f,e=factor_cost(k);c['factor']+=f;c['exponent']+=e
        z=Counter()
        for sign, bins in ((1,a),(-1,b)):
            for k in bins:
                x=k;p=2
                while p<=x:
                    while x%p==0:z[p]+=sign*k;x//=p
                    p+=1
        c['verification']+=N+sum(abs(e)+1 for e in z.values() if e)+2
        # independent rational oracle, no factor-vector reuse
        r=Fraction(prod(k**k for k in a if k),prod(k**k for k in b if k))
        o=Fraction(prod(k**k for k in Counter(x&t for x in raw).values()),prod(k**k for k in Counter(x&(s|t) for x in raw).values()))
        assert r==o;checks+=1
        return r
    def masks(t):return (1,2) if w==0 else ((1<<(t%4),1<<((t+1)%4)) if w==1 else (14,1))
    query(masks(0)[0],0);sample()
    for t in range(64):
        if t%(2 if w==2 else 4)==0:
            i=(37*t+11)%N;new=(13*t+7)%M;assert edit(raw[i],new);raw[i]=new
        else:query(*masks(t))
        sample()
    query(masks(63)[0],0);sample()
    before=sample();absent=h.index(0) if 0 in h else -1;c['scan']+=M
    assert not edit(-1,0) and not edit(0,M) and query(1,1) is None and query(M,0) is None
    if absent>=0:assert not edit(absent,0)
    assert sample()==before;sample()
    assert h==[raw.count(i) for i in range(M)]
    print(w,arm,checks,hits,misses,sum(v for k,v in c.items() if k not in ('serializeBytes','verification')),c['serializeBytes'],peak,absent,c['verification'])
    # additional malformed rejection outside matched accounting
    before=state();assert not edit(1.5,0) and query(1.5,0) is None and state()==before
for w in range(3):
    for a in 'ABC':run(w,a)

```
