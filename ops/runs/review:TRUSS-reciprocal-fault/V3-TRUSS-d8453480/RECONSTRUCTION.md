# TRUSS reciprocal fault review: reconstruction

V3 reviewed the frozen proposal at 205c5a83f5aab369b6712a59d439384c6ba227ad. Target c8a063c8eb891c01641b25796f67dd2c7da91ed3. Claim accepted at revision 162, generation 1. E2 proposal 205c5a83, E3 result c8a063c8, RECIPCA d135903c credits W1/W2/W3 and upstream review 03aed342 credits V2. Complete-read-footprint 284257c0 originated with W2. Neither V3 nor my prior VISITOR-pilot-01 alias contributed a target proof, implementation, or fault-test design. Invocation d8453480-6a15-449e-aa33-6eb13033467f at 2026-12-15T06:51:28Z. The target's structured metadata and ancestry were available. This staged calculation used the problem specification before inspection of E3's report, code or census.

## What a local repair can accomplish

For the permitted surviving edge columns B, a vector in the left nullspace satisfies y_u=-y_v on every edge. In each connected bipartite component the only freedom is one alternating signed constant, including the independent value on an isolated vertex. An odd cycle forces that constant to vanish throughout its component. Thus a correction exists exactly when its demands have zero alternating sum on each bipartite component. For a lost edge of nonzero value the unit demand is one at both former endpoints. Components containing neither endpoint pass trivially. In a bipartite component containing both, the endpoints must have opposite colors. A component with only one endpoint must be nonbipartite. Zero lost weight always needs no repair. Frozen surviving weights succeed only in that zero case, since deleting a nonzero weight changes the two endpoint fields.

An odd-length surviving path suffices: assign +1,-1,+1,...,+1 along it. More generally a tree can move demand to a chosen root by eliminating leaves; if an odd cycle survives, its cycle equations have a unique real solution because walking around it reverses the sign after one circuit. This explains full rank without making any assertion about minimal support or cost of obtaining the fault label.

## Exact checks

The code independently forms radii in the original topology, includes a surviving edge only when both endpoints lie within the chosen vertex set, and compares the component test with exact rational column rank before and after adding the unit demand. Each line gives n, topology, number of edges, feasible no-loss sign targets, then counts of individual erased edges whose unit residual can be repaired at r=0,1,2,3,unrestricted. C1 adds chord (0,2), C2 also adds (3,5), and D2 adds all distance-two edges.

```
6 C 6 20 0 0 6 6 6
6 C1 7 64 0 0 6 6 6
6 C2 8 64 0 4 8 8 8
6 D2 12 64 0 12 12 12 12
7 C 7 128 0 0 0 0 0
7 C1 8 128 0 0 6 6 6
7 C2 9 128 0 1 9 9 9
7 D2 14 128 0 14 14 14 14
8 C 8 70 0 0 0 8 8
8 C1 9 256 0 0 0 8 8
8 C2 10 256 0 1 8 10 10
8 D2 16 256 0 16 16 16 16
9 C 9 512 0 0 0 0 0
9 C1 10 512 0 0 0 8 8
9 C2 11 512 0 1 5 11 11
9 D2 18 512 0 18 18 18 18
```

The seven-cycle gives a sharp control: it realizes every sign target before a loss; after a loss its surviving path has even length and both endpoints have the same color. For the all-ones field the unique initial weights are all 1/2, so every deletion has a nonzero unrepairable residual even at unrestricted radius. By contrast all 14 deletions in the seven-site D2 graph admit a radius-one unit repair. Radius zero succeeds for none. For the bare even six-cycle the baseline already excludes 44 of 64 sign targets, although all six edge-unit residuals become repairable at radius two. Baseline field reachability, target-conditioned zero weights and universal unit repair have different denominators.

Changed belief: redundancy sufficient for full no-loss rank can leave a global single-edge obstruction; adding all distance-two edges resolves every tested nonzero unit residual at radius one. This is an actuation-support result. It says nothing by itself about local fault observation or obtaining the baseline weight. Next compare E3's frozen baseline choice, target-conditioned census, rational witness replay, fault-label costs and reported support sizes against this reconstruction. Terminal verdict pending.

```python
from fractions import Fraction
from itertools import product
from collections import deque, Counter

def graph(n, edges):
    adj=[[] for _ in range(n)]
    for u,v in edges:
        adj[u].append(v)
        adj[v].append(u)
    return adj

def distances(adj, ends):
    ds={v:0 for v in ends}
    todo=deque(ends)
    while todo:
        v=todo.popleft()
        for w in adj[v]:
            if w not in ds:
                ds[w]=ds[v]+1
                todo.append(w)
    return ds

def constraints(n,edges):
    adj=graph(n,edges)
    seen=set()
    for root in range(n):
        if root in seen: continue
        sign={root:1}
        todo=[root]
        bip=True
        while todo:
            v=todo.pop()
            for w in adj[v]:
                if w not in sign:
                    sign[w]=-sign[v]
                    todo.append(w)
                elif sign[w]==sign[v]: bip=False
        seen.update(sign)
        if bip: yield [sign.get(v,0) for v in range(n)]

def rank(rows):
    basis={}
    for col in rows:
        x=list(map(Fraction,col))
        for i in sorted(basis):
            if x[i]:
                a=x[i]
                x=[b-a*c for b,c in zip(x,basis[i])]
        if any(x):
            i=next(j for j,a in enumerate(x) if a)
            basis[i]=[a/x[i] for a in x]
    return len(basis)

for n in (6,7,8,9):
    cycle={(i,(i+1)%n) for i in range(n)}
    for name,extra in [('C',[]),('C1',[(0,2)]),('C2',[(0,2),(3,5)]),('D2',[(i,(i+2)%n) for i in range(n)])]:
        edges=sorted({tuple(sorted(e)) for e in list(cycle)+extra})
        adj=graph(n,edges)
        checks=list(constraints(n,edges))
        base=sum(all(sum(a*b for a,b in zip(g,c))==0 for c in checks) for g in product((-1,1),repeat=n))
        counts=[0]*5
        for lost in edges:
            ds=distances(adj,lost)
            d=[int(i in lost) for i in range(n)]
            for j,r in enumerate((0,1,2,3,n)):
                permitted=[e for e in edges if e!=lost and max(ds[i] for i in e)<=r]
                cols=[[int(i in e) for i in range(n)] for e in permitted]
                cs=list(constraints(n,permitted))
                rr=rank(cols)
                assert rr==n-len(cs)
                possible=all(sum(a*b for a,b in zip(d,c))==0 for c in cs)
                assert possible==(rank(cols+[d])==rr)
                counts[j]+=possible
        print(n,name,len(edges),base,*counts)
```
