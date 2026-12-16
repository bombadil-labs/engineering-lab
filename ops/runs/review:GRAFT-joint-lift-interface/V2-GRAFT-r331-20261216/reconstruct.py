from collections import Counter
import json

def span(g):
    s={0}
    for v in g: s |= {u^v for u in s}
    return frozenset(s)

def all_spaces(n):
    seen={frozenset({0})}; frontier=list(seen)
    while frontier:
        s=frontier.pop()
        for v in range(1,1<<n):
            if v not in s:
                t=s|frozenset(u^v for u in s)
                if t not in seen: seen.add(t); frontier.append(t)
    return sorted(seen,key=lambda s:(len(s),tuple(sorted(s))))

def dim(s):
    assert len(s)>0 and len(s)&(len(s)-1)==0
    return len(s).bit_length()-1

def analyze(pairs,d,h,all_choices=False):
    mask=(1<<d)-1; totals=Counter(); hist=Counter(); obhist=Counter()
    for L,M in pairs:
        l={x:sorted(v>>d for v in L if v&mask==x) for x in range(1<<d)}
        m={x:sorted(v>>d for v in M if v&mask==x) for x in range(1<<d)}
        K={u^v for u in l[0] for v in m[0]}; q=h-dim(K)
        hist[q]+=1; totals['pairs']+=1
        common={x for x in l if l[x] and m[x]}
        joint={v&mask for v in L&M}; ds=set()
        for x in range(1<<d):
            totals['queries']+=1
            direct=[y for y in range(1<<h) if x|(y<<d) in L and x|(y<<d) in M]
            assert bool(direct)==(x in joint)
            if x not in common:
                assert not direct; totals['local_rejects']+=1; continue
            totals['local_both']+=1
            a,b=l[x][0],m[x][0]; delta=a^b
            canon=lambda y:min(y^k for k in K)
            sa,sb=canon(a),canon(b); ds.add(canon(delta))
            # C full-coordinate test and D canonical quotient representative equality.
            assert (delta in K)==(sa==sb)==bool(direct)
            totals['full_payload_bits']+=2*h;totals['quotient_payload_bits']+=2*q
            if all_choices:
                for aa in l[x]:
                    for bb in m[x]:
                        assert canon(aa^bb)==canon(delta)
                        totals['choice_checks']+=1
            if direct:
                u,v=next((u,v) for u in l[0] for v in m[0] if u^v==delta)
                y=a^u;assert y==b^v and y in direct
                totals['witnesses']+=1
                if a!=b: totals['different_lift_witnesses']+=1
            else: totals['false_positives']+=1
        # canonical representatives need not be assumed linear; count cosets.
        obs=dim(common)-dim(joint);assert len(ds)==1<<obs and obs<=q
        obhist[obs]+=1
    return dict(totals),dict(sorted(hist.items())),dict(sorted(obhist.items()))

def large():
    for seed in range(1,65):
        s=seed
        def nxt():
            nonlocal s
            s=(s^(s<<13))&0xffffffff;s=(s^(s>>17))&0xffffffff;s=(s^(s<<5))&0xffffffff
            return s&255
        yield span([nxt() for _ in range(1+seed%8)]),span([nxt() for _ in range(1+(seed+3)%8)])

spaces=all_spaces(4); counts=Counter(dim(s) for s in spaces);assert dict(counts)=={0:1,1:15,2:35,3:15,4:1}
small=analyze(((l,m) for l in spaces for m in spaces),2,2,True)
big=analyze(large(),4,4)
fibers=[{y for y in range(4) if y&1==0},{y for y in range(4) if y&2==0},{y for y in range(4) if y.bit_count()%2==1}]
pairwise=[sorted(fibers[i]&fibers[j]) for i,j in [(0,1),(0,2),(1,2)]]
assert all(pairwise) and not set.intersection(*fibers)
print(json.dumps({'small':small,'large':big,'three_service_pairwise_witnesses':pairwise,'triple':[]},indent=2))
