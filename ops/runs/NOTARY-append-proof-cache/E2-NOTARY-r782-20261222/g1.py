import hashlib, json
from collections import Counter
cost = Counter()
def h(tag, data):
    cost['hash'] += 1
    return hashlib.sha256(bytes([tag])+data).digest()
def split(n):
    return 1 << ((n-1).bit_length()-1)
def root(xs):
    cost['recursive_root_call'] += 1
    if len(xs)==1: return h(0,xs[0])
    k=split(len(xs)); return h(1,root(xs[:k])+root(xs[k:]))
def stack_root(xs):
    stack=[]
    for i,x in enumerate(xs):
        cost['stack_leaf'] += 1
        stack.append(h(0,x)); j=i
        while j&1:
            cost['stack_merge'] += 1
            b=stack.pop(); a=stack.pop(); stack.append(h(1,a+b)); j>>=1
    while len(stack)>1:
        cost['stack_merge'] += 1
        b=stack.pop(); a=stack.pop(); stack.append(h(1,a+b))
    return stack[0]
def proof(xs,i):
    cost['proof_call'] += 1
    if len(xs)==1: return []
    k=split(len(xs))
    if i<k: return proof(xs[:k],i)+[root(xs[k:])]
    return proof(xs[k:],i-k)+[root(xs[:k])]
def verify(x,i,n,path,expected):
    cost['verify_call'] += 1
    if not 0<=i<n: return False
    fn,sn=i,n-1; r=h(0,x)
    for p in path:
        cost['verify_node'] += 1
        if sn==0: return False
        if fn&1 or fn==sn:
            r=h(1,p+r)
            while fn and not fn&1:
                cost['verify_shift'] += 1
                fn>>=1; sn>>=1
        else: r=h(1,r+p)
        fn>>=1; sn>>=1
    cost['root_compare'] += 1
    return sn==0 and r==expected
rows=[]
for fixture in ('unique','repeated'):
    for n in (4,5,7,8,9,16):
        xs=[(f'leaf-{i:02d}' if fixture=='unique' else f'leaf-{i%3:02d}').encode() for i in range(n)]
        a=root(xs); b=stack_root(xs); cost['root_compare']+=1
        assert a==b
        results=[]
        for i,x in enumerate(xs):
            path=proof(xs,i); ok=verify(x,i,n,path,a); assert ok
            results.append([i,len(path),ok])
        rows.append(dict(fixture=fixture,size=n,root=a.hex(),stack_agrees=a==b,indices=results))
assert sum(cost.values())<=20000
print(json.dumps(dict(rows=rows,cost=dict(cost),named_operations=sum(cost.values()),legal_indices=sum(len(r['indices']) for r in rows)),separators=(',',':')))
