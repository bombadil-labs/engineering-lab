from verify import output,good
from itertools import product
# Frozen author witnesses at 60b1061608570283ac0dacb339bce013ec0c0d76.
W={1:[[2,1,1,1,1,1,3,1,1],[3,1,1,1,1,1,3,1,1]],2:[[2,1,1,1,1,1,1,2,2,1],[2,1,1,1,1,1,3,0,1,1],[3,1,1,1,1,1,3,0,1,1],[3,1,1,1,1,1,3,0,3,1]]}
cases=0; checks=0
for k,ws in W.items():
    n=8+k
    fs=[frozenset()]+[frozenset([i]) for i in range(n)]+([frozenset([6,7])] if k==2 else [])
    for c in ws:
        assert all(good(*p) for p in output(k,c,fs[0]))
        for f in fs:
            for a,b in output(k,c,f):
                assert good(a,b)==(a!=0 and b!=0 and a!=b)
                checks+=1
            cases+=1
for d,p,q in product(range(4),repeat=3):
    rank=lambda x,y:x!=0 and y!=0 and x!=y
    assert not (rank(d,p) and rank(d,q) and rank(d,p^q))
print({'author_policy_pattern_cases':cases,'sink_rank_collision_checks':checks,'coset_triples':64})
