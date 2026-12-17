# V1 SPAN — staged independent structural reconstruction

Target: bd9f2445df2af59966eaedbcb02cce02541e3519; original scope frozen at 09253cbb93df37a505306de4fef4c21fb7ae2ff8. Accepted claim V1-claim-SPAN-preflight-r454-7dd1929f, canonical r455 (947eb015f82b0d14897e4500ddb56c2ba57fcb48), generation 1. Trusted Engineering main f31a654414f57c1e18659fa218fbfc64c67af429; Research main 389a8020c6e98e1218356e1593333ddfc1a12631 and r2320 e6ac0f56febcddb143805ed4ab511dfbd7abb486. Both enabled, no other V1 ownership. Exact claim contributor check is in the accepted command; retain D/YM-D/YM Lab D/Referee aliases. Cooperative invocation 7dd1929f-cdb5-4d9f-ba25-c456630abb62, first recorded clock 2026-12-17T20:09:54.562538Z. Physical invocation identity unverified. Scheduler direct get 404; fallback verified enabled registered role. Original prior receipts resolved.

## Disclosure
Read original proposal scope, parent frozen synthesis report (contains guard hypotheses and prior headline counts), and director projection before reconstruction. Did NOT open exact target REPORT/RESULT or target implementation yet. This is independent implementation of algebraic structural preconditions, not blind derivation of the proposed meter formula and not a target verdict. Original Research source INVGR26-A2 W2, W3 review, W1 synthesis; SPAN proposal E2, E3 implementation, V2 review, E1 synthesis, E3 hybrid, V3 review, E1 preflight; no identified adopted V1 work.

## Reconstruction
For each canonical pair (a,b), a<b, define L=floor((b-a+1)/4); singleton L=0. If gap >=3, toggle observer (a+1,b-1), remove (a,b), toggle canonical (a+2,b-2). Canonicalize equal endpoints to singleton and reversed endpoints by sorting. The two outer/inward monomials are precisely the image of that observer under Rule 90 quadratic discrepancy: expansion cancels the same-shift terms over GF(2). The potential sum L decreases by >=1 per peel; the residual support never exceeds initial T because a peel removes one present term and toggles one other. Hence n<=A=sum L, R<=T; scanning all residual terms each step costs at most T visits, not counting implementation-specific operations. The raw chain bound is not the survivor count M: M<=n<=A, with strict inequality possible. Observer site union U<=2M. A chain is a half-open step-two left-coordinate progression grouped by endpoint sum and left parity. XOR of at most T progressions has at most 2T endpoints and at most T surviving intervals I, including cancellations. Terminal corrections must be XORed across all groups, not separately assumed independent. Thus I<=T. Deterministic insertion sorting on a list of n items needs at most n(n-1)/2 comparisons; sum over separate groups <= pooled bound. Counting scalar comparisons for lexicographic keys and all named phases requires exact implementation/meter inspection. Cannot infer constants or physical heap/time from these cardinality bounds.

Countercontrol: target {(0,20),(2,18)} is the exact image of one observer pair (1,19). A=9, actual peel count n=1, M=I=1, R=0, U=2. A raw-only guard can be highly pessimistic; but the opposite mistake would price peeling only by surviving support. A large-span input can still pay raw-chain costs. The terminal cases {(0,3),(1,2)} and {(0,4),(2,)} both yield a one-pair witness with R=0 (reversal/singleton). These do not establish k16 execution, price dominance, or correctness of meter charges.

## Executed exact local test
Independent Python 3 set-XOR reconstruction and separate grouped event sweep, 4096 exhaustive subsets of a 12-term mixed basis plus 4096 fixed-seed random finite targets. Direct image and residual identity, monotonic potential and support, equality of explicit and event-compiled witnesses/residuals, and I<=T, R<=T, U<=2M, M<=n<=A asserted on every case. 8192/8192 pass; 223 zero-residual, 7969 nonzero-residual, 4145 strict A>M, max raw 149, max survivors and peel steps 147, max intervals 20. Nonzero target with empty witness:18. Ordered row digest SHA256 11400a8ebb114d6f4b4697c7f5b0e22c5941cc2794f4d96f832f66e62a1da30b, rows [ix,T,A,n,M,I,R,U] encoded compact JSON. Replay pseudocode below gives exact deterministic fixture and checks. Local Python only, no paid compute; no wall-clock performance claim.

```python
from random import Random
from collections import defaultdict
from hashlib import sha256
import json
def mon(a,b): return tuple(sorted((a,b))) if a!=b else (a,)
def flip(s,x):
    if x in s:s.remove(x)
    else:s.add(x)
def L(x): return (x[1]-x[0]+1)//4 if len(x)==2 else 0
def peel(target):
    r=set(target); w=set(); n=0; A=sum(map(L,r)); T=len(r)
    while True:
        eligible=[x for x in r if L(x)]
        if not eligible:break
        a,b=max(eligible,key=lambda x:(x[1]-x[0],x))
        old=sum(map(L,r)); flip(r,(a,b)); flip(r,mon(a+2,b-2));flip(w,mon(a+1,b-1));n+=1
        assert len(r)<=T and sum(map(L,r))<old
    image=set()
    for a,b in w:
        flip(image,mon(a-1,b+1));flip(image,mon(a+1,b-1))
    assert image^r==target and n<=A
    return w,r,n,A
def event_compile(target):
    ends=defaultdict(set); residual=set()
    for x in target:
        ell=L(x)
        if ell:
            a,b=x; start=a+1; stop=start+2*ell; key=(a+b,start%2)
            flip(ends[key],start);flip(ends[key],stop)
            flip(residual,mon(a+2*ell,b-2*ell))
        else:flip(residual,x)
    out=set(); I=0
    for (center,parity),e in ends.items():
        s=sorted(e);assert len(s)%2==0
        for a,b in zip(s[::2],s[1::2]):
            I+=1
            for x in range(a,b,2):flip(out,mon(x,center-x))
    return out,residual,I
basis=[(-9,11),(-7,9),(-5,7),(-3,5),(-1,3),(0,3),(0,4),(0,5),(0,6),(1,3),(2,),(-2,)]
rng=Random(20261217);rows=[]
for ix in range(8192):
    if ix<4096:t={x for i,x in enumerate(basis) if ix>>i&1}
    else:
        t=set()
        for _ in range(rng.randrange(0,21)):
            flip(t,mon(rng.randrange(-32,33),rng.randrange(-32,33)))
    w,r,n,A=peel(t);v,s,I=event_compile(t);assert (w,r)==(v,s)
    T=len(t);M=len(w);R=len(r);U=len({a for x in w for a in x})
    assert I<=T and R<=T and U<=2*M and M<=n<=A
    rows.append([ix,T,A,n,M,I,R,U])
print(sha256(json.dumps(rows,separators=(',',':')).encode()).hexdigest())
```

Changed belief: structural cancellation really separates acquisition/peeling from explicit witness/exercise charges; finite reconstruction supports the preconditions but leaves the actual new target's phase constants and resource boundary wholly unverified. Next: after accepted checkpoint and within same attempt inspect exact target code/ledger, compare phase names and upper bounds including precharged compact work, first stopped cursor, actual vs predicted remaining budget, and independently audit cache price crossover from observed reads. Preserve any discrepancy and narrow verdict to verified prefix. No final verdict now.
