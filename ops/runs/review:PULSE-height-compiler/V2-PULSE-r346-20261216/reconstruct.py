import json

def rot(x,k,n):
    k %= n
    return ((x << k) | (x >> (n-k))) & ((1<<n)-1)

def oracle_step(x,a,n):
    y=0
    for j in range(a+1):
        if j & a == j: y ^= rot(x,j,n)
    return y

def literal(x,a,n):
    h=0
    while x:
        x=oracle_step(x,a,n); h+=1
        assert h<=n
    return h

def power(x,k,n):
    j=1
    while k:
        if k&1: x ^= rot(x,j,n)
        j*=2; k>>=1
    return x

def search(x,a,n):
    lo,hi=0,n
    while lo<hi:
        m=(lo+hi)//2
        if power(x,a*m,n)==0: hi=m
        else: lo=m+1
    return lo

def pascal(x,n):
    j=1
    while j<n:
        mask=sum(((1<<j)-1)<<k for k in range(0,n,2*j))
        x ^= (x>>j)&mask
        j*=2
    return x

def height(x,a,n):
    if not x: return 0
    y=pascal(x,n); v=(y&-y).bit_length()-1
    return (n-v+a-1)//a

def d(x,a,n): return x if height(x,a,n)%2 else 0

def controls(n):
    out=[0,(1<<n)-1,1,1<<(n-1),sum(1<<j for j in range(0,n,2))]
    out += [sum(1<<j for j in range(v+1) if j&v==j) for v in sorted({0,1,2,3,n//2,n-1}) if v<n]
    for s in range(1,17):
        x=0
        for i in range(n):
            s ^= (s<<13)&0xffffffff; s ^= s>>17; s ^= (s<<5)&0xffffffff
            x |= (s&1)<<i
        out.append(x)
    return out

def run():
    counts={}; collisions={}; examples={}; duplicates=0; literal_steps=0
    for n in (2,4,8,16,32,64,128,256,512,1024):
        xs=list(range(1<<n)) if n<=8 else controls(n)
        duplicates+=len(xs)-len(set(xs)); counts[n]=0
        for a in sorted({1,2,3,5,n//2,n}&set(range(1,n+1))):
            table=[literal(x,a,n)%2 for x in xs] if n<=8 else None
            for i,x in enumerate(xs):
                h=literal(x,a,n); literal_steps+=h
                assert search(x,a,n)==height(x,a,n)==h
                assert pascal(pascal(x,n),n)==x
                y=oracle_step(x,a,n)
                assert power(x,a,n)==y
                assert d(y,a,n)^oracle_step(d(x,a,n),a,n)==y
                assert d(rot(x,1,n),a,n)==rot(d(x,a,n),1,n)
                if table is not None: assert table[i]==h%2
                counts[n]+=1
            if n<=8 and a==1:
                pairs=[(x,x|(1<<(n-1))) for x in range(1<<(n-1)) if height(x,1,n)%2!=height(x|(1<<(n-1)),1,n)%2]
                collisions[n]=len(pairs); examples[n]=pairs[0]
    neg={}
    for n in (3,6):
        x=1
        for _ in range(n): x=oracle_step(x,1,n)
        assert x!=0; neg[n]=x
    assert rot(1,2,8)!=0 and oracle_step(1,8,8)==0
    print(json.dumps(dict(rows_by_n=counts,total=sum(counts.values()),duplicate_input_rows_before_a=duplicates,literal_height_steps=literal_steps,prefix_collisions=collisions,prefix_examples=examples,nonnilpotent_E_to_N_on_1=neg),sort_keys=True))
if __name__=='__main__': run()
