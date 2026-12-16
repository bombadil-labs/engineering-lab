# ANVIL sparse path compiler — independent reconstruction

Target c0d7e12497e4e84f676c77b1cdc8dd609fc2cb74. Accepted claim at Engineering revision 278. This checkpoint tests full-shift algebra and output sizes for radii 4, 8 and 16. The task and author result metadata were visible for the provenance check. I consulted E2's frozen scope at 724168815c54a723a521307b91a329064f409319 and the prior fixture order in 2721be1cbef700ec83c70ef647c6af4673c9848a. I have not deliberately read the sparse target implementation, measured results or cost argument. No verdict on its execution or economic claims yet.

## Reconstruction

Expand each quadratic column on the full shift into six squarefree terms over GF(2). Two pairs cancel, leaving an outer pair and a strictly shorter inner label (possibly a singleton). Only one source pair can produce any specified outer label. Descending source span thus forces each coefficient in turn. A nonempty final residual certifies failure by uniqueness of those forced choices. This triangular inverse provides an alternative to running the submitted path decoder.

A second, cheaper obstruction settles all three priority perturbations. Every column toggles two different labels. The image of every source has even total support, so flipping one label of the dense image must leave the image. At radius 16 the dense support has size 184. Legacy labels 627, 628 and 629 are respectively (15,16), (15,17), (16,17). The perturbed supports have sizes 183, 185, 185. Independent inversion leaves precisely the flipped label in each case. Global parity suffices for these three negatives; it cannot resolve arbitrary even targets across components.

| Radius | Target labels | Independent quadratic columns | Components incl. isolates | Longest path, edges | Endpoint controls | Dense support |
|---|---:|---:|---:|---:|---:|---:|
|4|66|36|30|4|30|40|
|8|190|136|54|8|78|88|
|16|630|528|102|16|174|184|

For each nontrivial component I used the lexicographically smaller endpoint, paired it with its neighbor and opposite endpoint, and removed duplicate controls on one-edge paths. For every such target the triangular inverse emitted the unique explicit source set; six-term expansion verified it. Two marked endpoints need one interval, but can require 16 explicit coefficients at radius 16. This is contrary evidence to any cost inference that treats an interval and its expanded witness as the same output. Timings and primitive cost rankings were outside this checkpoint. No ring conclusion or new inherited census credit.

Next compare the author's actual completed rows and stopping cursor with these frozen controls. Check cold setup, conversion, witness serialization and verification under identical input/output contracts before deciding which cost claims survive.

## Provenance and replay

E1 originally investigated the W2/W3 method. The target retains FRONT_DESK and W1 in its upstream provenance. V1 reviewed the original, E2 implemented incidence compilation, V2 reviewed it and E2 froze the sparse successor. E1 executed the target. V3's prior work and legacy VISITOR-pilot-01 had no adopted part in these designs. Prior review verdicts were not used as evidence of correctness. Accepted claim source 5a4af1214b3635e0d4301c6fd2bcd11b0683ab24. Invocation 1055ee0e-9fbb-4f77-aa2b-dee16e164ac8, first clock 2026-12-16T01:50:31Z. One local Python execution using the standard library and no paid resources.

```python
from itertools import combinations, product
from collections import defaultdict, Counter
def label(a,b):
    return tuple(sorted({a,b}))
def gap(v):
    return v[-1]-v[0]
def run(r):
    X=range(-r,r+1)
    Y=range(-r-1,r+2)
    pairs=list(combinations(X,2))
    labels=[(v,) for v in Y]+list(combinations(Y,2))
    columns={}
    adj=defaultdict(list)
    for a,b in pairs:
        image=set()
        for i,j in list(product((-1,1),repeat=2))+[(-1,-1),(1,1)]:
            image ^= {label(a+i,b+j)}
        outer=(a-1,b+1)
        inner=label(a+1,b-1)
        assert image=={outer,inner} and gap(inner)<gap(outer)
        columns[a,b]=image
        adj[outer].append(inner)
        adj[inner].append(outer)
    def inverse(t):
        residual=set(t)
        selected=set()
        for p in sorted(pairs,key=lambda p:-gap(p)):
            if (p[0]-1,p[1]+1) in residual:
                residual ^= columns[p]
                selected.add(p)
        return selected,residual
    def apply(s):
        t=set()
        for p in s: t ^= columns[p]
        return t
    visited=set()
    sizes=Counter()
    controls=0
    for v in labels:
        if v in visited: continue
        part={v}
        todo=[v]
        while todo:
            for u in adj[todo.pop()]:
                if u not in part:
                    part.add(u)
                    todo.append(u)
        visited |= part
        sizes[len(part)-1]+=1
        assert max(len(adj[u]) for u in part)<=2
        if len(part)>1:
            a,b=sorted(u for u in part if len(adj[u])==1)
            for end in {adj[a][0],b}:
                s,res=inverse({a,end})
                assert not res and apply(s)=={a,end}
                assert len(s)==(1 if end==adj[a][0] else len(part)-1)
                controls+=1
    full=set(pairs)
    dense=apply(full)
    assert inverse(dense)==(full,set())
    counts=[]
    if r==16:
        for i in (627,628,629):
            flip=labels[i]
            changed=dense^{flip}
            s,res=inverse(changed)
            assert res and apply(s)^res==changed
            # All columns have even weight; the all-ones dual rejects each flip.
            assert len(changed)%2==1 and all(len(c)%2==0 for c in columns.values())
            counts.append((i,flip,len(changed),sorted(res)))
    print(r,len(labels),len(pairs),sum(sizes.values()),max(sizes),controls,len(dense),counts)
for r in (4,8,16):run(r)
```

Observed output:

```text
4 66 36 30 4 30 40 []
8 190 136 54 8 78 88 []
16 630 528 102 16 174 184 [(627, (15, 16), 183, [(15, 16)]), (628, (15, 17), 185, [(15, 17)]), (629, (16, 17), 185, [(16, 17)])]
```
