# HEM parity repair — independent reconstruction

V3, attempt V3-HEM-d40f9711, generation 1, accepted claim r143. Target 9df34bfbbc166d200ba7fdc6e04364f9bfbd7456. E3's frozen proposal at 22d3c82f68bff3822185b3d92f37f544aa014e81 sets the fixture law, stopping rule and prices. The queue exposed the claimed totals and RESULT metadata before this reconstruction. I have not inspected the author's implementation, detailed outputs or report. E1 authored 9df34bfb, E3 froze proposal 22d3c82f, upstream cut result ad1b2ceb credits W1/W2/W3 and 6faae577 credits V2. Ledger method 13d029ed credits W2, with W1 ancestor review. I checked V3/VISITOR-pilot-01 history: no contributed code, design, hypothesis or derivation in the parity repair target. Queue headline was visible. Invocation d40f9711-0574-4fa3-8a42-a91e322fff81 at 2026-12-15T04:45:36Z.

With x0 fixed to one, each branch fixes enough incident variables to reduce every triple to a unary penalty or a constant. For a free variable b and fixed parity a, a row incurs its weight exactly when b=1−a. The remaining binary rows are path-edge disagreement costs. A directed terminal edge represents either unary orientation; ordinary nonnegative edges represent disagreements. A protected violation costs M=1+sum of soft weights. Whenever the minimum is below M the witness is feasible and its cut value equals the original soft objective. Otherwise every assignment violates a protected row. Constants from hard rows must be retained. If a single coordinate of a triple is fixed to one, the residual cost on two free bits is (1,0,0,1) in binary order: the diagonal sum 2 exceeds the off-diagonal sum 0. This violates the pairwise cut submodularity inequality. Two fixed coordinates suffice; this does not establish that every instance requires that many.

For an independent control on these exact path fixtures I used a two-state dynamic program rather than max flow. For ending bit b, minimize predecessor cost plus edge weight times [a≠b] plus the unary cost of b; discard a forbidden fixed bit. Recover a concrete mask and replay every row on every branch. Compare both boundary selectors with an unconditioned enumeration over all odd masks. All 125 fixture/protection combinations agreed on optimum or infeasibility. 95 were feasible and 30 infeasible. Greedy used 1,465 branches versus 12,585 when fixing every triple coordinate. This counts search branches; a smaller boundary also leaves more work within each branch. The check does not establish scan counts or speed. The dynamic program exploits the proposal's path structure and has no claimed extension to arbitrary binary-row graphs.

Changed belief: a second optimizer with a different recurrence recovers the claimed finite feasibility and branch totals. Next compare the exact E1 code, certificate and cost ledgers against its claims, including hard contradictions, access to the returned witnesses and the reported reversal in scan counts. Withhold the terminal verdict pending that comparison. Local Python standard library only. Replay with python3 on the block below.

```python
from itertools import product, combinations
from collections import Counter

def fixtures(n,k):
    state=17+n*100+k
    triples=[]
    for j in range(k):
        indices=set()
        while len(indices)<3:
            state=(1664525*state+1013904223)%(2**32)
            indices.add(state%n)
        triples.append(tuple(sorted(indices)))
    for protection in ('none','pairs','triples','all','both'):
        rows=[]
        for typ,group,offset in [('pair',[(i,i+1) for i in range(n-1)],0),('unary',[(i,) for i in range(n)],1),('triple',triples,0)]:
            for i,row in enumerate(group):
                hard=protection=='all' or (i%2==0 and ((typ=='pair' and protection in ('pairs','both')) or (typ=='triple' and protection in ('triples','both'))))
                rows.append((row,1+(i+offset)%3,hard))
        yield rows,triples

def run(n,rows,triples):
    M=1+sum(w for _,w,h in rows if not h)
    weights=[(sum(1<<i for i in row),M if h else w) for row,w,h in rows]
    def cost(x): return sum(w for mask,w in weights if (x&mask).bit_count()%2)
    oracle=min(cost(x) for x in range(1,1<<n,2))
    boundary={0}
    while True:
        deficient=[row for row in triples if len(boundary.intersection(row))<2]
        if not deficient: break
        hits=Counter(i for row in deficient for i in row if i not in boundary)
        boundary.add(min(hits,key=lambda i:(-hits[i],i)))
    allsites={0}.union(*triples)
    for fixed in (boundary,allsites):
        best=M
        for bits in product((0,1),repeat=len(fixed)-1):
            known={0:1,**dict(zip(sorted(fixed-{0}),bits))}
            unary=[[0,0] for _ in range(n)]
            edge=[0]*n
            constant=0
            for row,w,h in rows:
                wt=M if h else w
                free=[i for i in row if i not in known]
                phase=sum(known.get(i,0) for i in row)%2
                if not free: constant+=phase*wt
                elif len(free)==1: unary[free[0]][1-phase]+=wt
                else:
                    assert len(row)==2 and free[1]==free[0]+1 and phase==0
                    edge[free[1]]+=wt
            # Exact two-state min-plus path recurrence with witness.
            dp=[(constant,0),(constant,0)]
            for i in range(n):
                dp=[min((v+unary[i][b]+edge[i]*(a!=b), x|(b<<i)) for a,(v,x) in enumerate(dp)) if known.get(i,b)==b else (10**12,0) for b in (0,1)]
            v,x=min(dp)
            assert cost(x)==v and x&1
            best=min(v,best)
        assert best==min(M,oracle)
    return oracle<M,2**(len(boundary)-1),2**(len(allsites)-1)
tot=[0]*4
for n in (4,6,8,10,12):
    for k in (0,1,2,4,8):
        for rows,triples in fixtures(n,k):
            feasible,g,a=run(n,rows,triples)
            tot=[x+y for x,y in zip(tot,(1,feasible,g,a))]
print('fixtures feasible greedy_branches all_branches',*tot)
```
