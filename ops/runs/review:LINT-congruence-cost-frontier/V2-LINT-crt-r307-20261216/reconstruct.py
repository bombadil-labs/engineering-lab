from itertools import product, combinations
from math import gcd, lcm

def det(a,b): return a[0]*b[1]-a[1]*b[0]
def egcd(a,b):
    if b==0: return abs(a), (1 if a>=0 else -1), 0
    g,x,y=egcd(b,a%b); return g,y,x-(a//b)*y

def solve(a,c,m):
    g=gcd(a,m)
    if c%g: return None
    n=m//g
    return (0,1) if n==1 else ((c//g)*pow(a//g,-1,n)%n,n)

def crt(x,y):
    if x is None or y is None:return None
    r,m=x;s,n=y
    z=solve(m,s-r,n)
    return None if z is None else ((r+m*z[0])%lcm(m,n),lcm(m,n))

def witness(A,b):
    pairs=[(i,j,det(A[i],A[j])) for i,j in combinations(range(3),2)]
    for i,j,d in pairs:
        if d:
            k=3-i-j;m=abs(d)
            u=crt(solve(det(A[k],A[j]),det(b,A[j]),m),solve(det(A[i],A[k]),det(A[i],b),m))
            if u is None:return None
            t=u[0];v=[b[q]-t*A[k][q] for q in (0,1)]
            x,y=det(v,A[j]),det(A[i],v)
            assert x%d==y%d==0
            z=[0]*3;z[i]=x//d;z[j]=y//d;z[k]=t;return z
    if not any(any(a) for a in A): return [0]*3 if b==(0,0) else None
    a=next(a for a in A if any(a))
    if det(a,b):return None
    q=0 if a[0] else 1
    g,x,y=egcd(A[0][q],A[1][q]);h,u,v=egcd(g,A[2][q])
    if b[q]%h:return None
    return [x*u*(b[q]//h),y*u*(b[q]//h),v*(b[q]//h)]

def oracle(A,b):
    g=gcd(*(det(a,c) for a,c in combinations(A,2)))
    if g:return all(det(a,b)%g==0 for a in A)
    if not any(any(a) for a in A):return b==(0,0)
    a=next(a for a in A if any(a));q=0 if a[0] else 1
    return det(a,b)==0 and b[q]%gcd(*(a[q] for a in A))==0

def replay(A,z):return tuple(sum(a[q]*v for a,v in zip(A,z)) for q in (0,1))

def scan(A,b):
    for i,j in combinations(range(3),2):
        d=det(A[i],A[j])
        if d:
            k=3-i-j
            for t in range(abs(d)):
                v=tuple(b[q]-t*A[k][q] for q in (0,1))
                x,y=det(v,A[j]),det(A[i],v)
                if x%d==y%d==0:return t
            return None
    return None

if __name__=='__main__':
    counts={0:[0,0],1:[0,0],2:[0,0]}; scans=0
    for A in product(list(product(range(-2,3),repeat=2)),repeat=3):
        rank=2 if any(det(a,c) for a,c in combinations(A,2)) else int(any(any(a) for a in A))
        for b in product(range(-2,3),repeat=2):
            z=witness(A,b); ok=oracle(A,b); assert (z is not None)==ok,(A,b,z,ok)
            if ok: assert replay(A,z)==b,(A,b,z)
            counts[rank][0]+=1;counts[rank][1]+=ok
            if rank==2:
                t=scan(A,b);assert (t is not None)==ok
                if ok:
                    i,j=next((i,j) for i,j in combinations(range(3),2) if det(A[i],A[j])); assert z[3-i-j]==t
                scans+=1
    print('rank:[decisions,positives]',counts,'rank2 scan checks',scans)
    for m in (2,8,32,64):
        A=((m,0),(0,m+1),(1,1));b=(0,1);z=witness(A,b);t=scan(A,b);assert z[2]==t==m*m and replay(A,z)==b
        print('cold',m,'det',m*(m+1),'witness',z,'scan candidate count',t+1)
