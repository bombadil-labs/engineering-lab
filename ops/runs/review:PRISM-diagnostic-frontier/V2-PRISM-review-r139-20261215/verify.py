import itertools as it, functools as ft, collections as co, json
# Each bit of a column is the response for one hidden state. Complementary
# columns are interchangeable by flipping their observed bit; constant probes
# never help. Repeating probes remains allowed.
@ft.lru_cache(None)
def solve(cols, errors):
    pairs=list(it.combinations(range(4),2)); req=1+2*errors
    fixed=7; fixed_witness=None
    for k in range(1,7):
        for seq in it.combinations_with_replacement(cols,k):
            if all(sum(((p>>i)^(p>>j))&1 for p in seq)>=req for i,j in pairs):
                fixed=k; fixed_witness=seq; break
        if fixed<7:break
    @ft.lru_cache(None)
    def feasible(a,b,k):
        if (a|b).bit_count()<=1:return ()
        if not k:return None
        for p in cols:
            children=[]
            for m in (15^p,p):
                x=a&m; y=(b&m)|((a&(15^m)) if errors else 0)
                t=feasible(x,y,k-1)
                if t is None:break
                children.append(t)
            if len(children)==2:return (p,*children)
        return None
    tree=None; adaptive=7
    for k in range(1,7):
        tree=feasible(15,0,k)
        if tree is not None:adaptive=k;break
    assert adaptive<=fixed
    return fixed,adaptive,fixed_witness,tree

def validate(tree,errors):
    for h in range(4):
        for flip in (range(-1,6) if errors else [-1]):
            a,b=15,0; node=tree; step=0
            while node:
                p,*ch=node; bit=((p>>h)&1)^(step==flip); m=p if bit else 15^p
                a,b=a&m,(b&m)|((a&(15^m)) if errors else 0)
                node=ch[bit];step+=1
            assert a|b==1<<h,(h,flip,a,b)

def main():
    counts=[co.Counter(),co.Counter()]; witnesses=[{},{}]; masks=co.Counter()
    for raw in it.product(range(16),repeat=4):
        cols=tuple(sorted(set(min(p,15^p) for p in raw)-{0})); masks[cols]+=1
        for err in (0,1):
            f,a,seq,tree=solve(cols,err); key=f'{f},{a}'; counts[err][key]+=1
            if f>a and key not in witnesses[err]:
                validate(tree,err);witnesses[err][key]={'columns':raw,'canonical':cols,'fixed':seq,'adaptive_tree':tree}
    for cols in masks:
        for err in (0,1):
            f,a,seq,tree=solve(cols,err)
            if a<7:validate(tree,err)
    print(json.dumps({'matrix_count':sum(masks.values()),'unique_probe_sets':len(masks),'counts':counts,'witnesses':witnesses,'solver_cache':str(solve.cache_info())},indent=2))
if __name__=='__main__':main()
