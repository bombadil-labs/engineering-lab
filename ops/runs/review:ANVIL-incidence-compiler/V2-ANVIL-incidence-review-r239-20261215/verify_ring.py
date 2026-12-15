from itertools import combinations
import json

def xor_all(xs):
    z=0
    for x in xs:z^=x
    return z

def basis(vs):
    b={}
    for v in vs:
        while v:
            k=v.bit_length()-1
            if k not in b:b[k]=v;break
            v^=b[k]
    return b

def contains(v,b):
    while v:
        k=v.bit_length()-1
        if k not in b:return False
        v^=b[k]
    return True

def labels(xs):
    xs=sorted(set(xs))
    return [(x,) for x in xs]+list(combinations(xs,2))

def val(s,lab):
    return int(all((s>>i)&1 for i in lab))

def check(n,r):
    src=list(combinations(range(-r,r+1),2))
    tgt=labels(i%n for i in range(-r-1,r+2))
    ix={v:i for i,v in enumerate(tgt)}
    def label(i,j):return tuple(sorted({i%n,j%n}))
    def enc(v):return 1<<ix[v]
    def truth(lab):return sum(val(s,lab)<<s for s in range(1<<n))
    truths=[truth(v) for v in tgt]
    def eval_poly(mask):return xor_all(t for i,t in enumerate(truths) if mask>>i&1)
    adj=[[] for _ in tgt]; cols=[]; six=[]; direct=[]; aliases=[]
    evolved=[sum(((((s>>((i-1)%n))^(s>>((i+1)%n)))&1)<<i) for i in range(n)) for s in range(1<<n)]
    for k,(i,j) in enumerate(src):
        # Independent six-term expansion, preserving indexed source pairs.
        c=xor_all(enc(label(i+a,j+b)) for a,b in [(-1,-1),(-1,1),(1,-1),(1,1),(-1,-1),(1,1)])
        six.append(c)
        u,v=ix[label(i-1,j+1)],ix[label(i+1,j-1)]
        g=(1<<u)^(1<<v); cols.append(g)
        if i%n==j%n:aliases.append([i,j])
        if u!=v:adj[u].append((v,k));adj[v].append((u,k))
        d=sum((val(evolved[s],label(i,j))^val(s,label(i-1,j-1))^val(s,label(i+1,j+1)))<<s for s in range(1<<n))
        direct.append(d)
        assert c==g and eval_poly(c)==d,(n,r,k)
    # Forest traversal independent of elimination pivot choices.
    seen=set(); trees=[]
    for root in range(len(tgt)):
        if root in seen:continue
        order=[(root,-1,-1)];seen.add(root)
        for u,_,_ in order:
            for v,k in adj[u]:
                if v not in seen:seen.add(v);order.append((v,u,k))
        trees.append(order)
    b=basis(six); bt=basis(direct)
    assert len(b)==len(bt)==len(tgt)-len(trees)
    def solve(m):
        rem=m;w=0
        for tree in trees:
            for u,p,k in reversed(tree):
                if not (rem>>u&1):continue
                if p<0:return None,tree
                rem^=(1<<u)^(1<<p);w^=1<<k
        assert rem==0
        return w,None
    def cert(m):
        w,odd=solve(m)
        yes=contains(m,b)
        assert yes==contains(eval_poly(m),bt)==(w is not None),(n,r,m)
        if yes:assert xor_all(c for i,c in enumerate(six) if w>>i&1)==m
        else:
            cut=sum(1<<u for u,_,_ in odd)
            assert (m&cut).bit_count()%2==1 and all((c&cut).bit_count()%2==0 for c in six)
        return yes
    query=[1<<i for i in range(len(tgt))]+[(1<<i)|(1<<j) for i,j in combinations(range(len(tgt)),2)]
    positives=sum(cert(m) for m in query)
    # Every indexed source mask: parity certificate and truth-image consistency.
    for mask in range(1<<len(src)):
        m=xor_all(c for k,c in enumerate(six) if mask>>k&1)
        d=xor_all(c for k,c in enumerate(direct) if mask>>k&1)
        assert eval_poly(m)==d and cert(m)
    return dict(n=n,r=r,source_pairs=len(src),target_labels=len(tgt),rank=len(b),nullity=len(src)-len(b),components=len(trees),zero_columns=sum(c==0 for c in cols),collapsed_source_pairs=aliases,queries=len(query),positive=positives,negative=len(query)-positives,source_masks=1<<len(src),direct_basis_state_checks=len(src)*(1<<n))

if __name__=='__main__':
    rows=[check(n,r) for n in (3,4,5,6,8,9) for r in (1,2)]
    print(json.dumps(rows,indent=2))
    print('totals', {k:sum(row[k] for row in rows) for k in ('queries','positive','negative','source_masks','direct_basis_state_checks')})
