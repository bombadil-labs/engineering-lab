#!/usr/bin/env python3
"""V1 independently written exact finite SPLICE check; Python stdlib only."""
from itertools import product
from math import prod
import json, time

def interval(L,a,k):
    return sum(1 << ((a+2*j)%L) for j in range(k))

def dictionary(L):
    d={0:(0,0),(1<<L)-1:(0,L)}
    for k in range(1,L):
        for a in range(L):
            x=interval(L,a,k)
            assert x not in d
            d[x]=(a,k)
    return d

def guard(L,x):
    seq=[(x>>((2*j)%L))&1 for j in range(L)]
    k=sum(seq)
    if k in (0,L): return (0,k)
    starts=[j for j in range(L) if seq[j] and not seq[(j-1)%L]]
    return ((2*starts[0])%L,k) if len(starts)==1 else None

def raw_oracle(L,x,p,en,ed):
    # Direct product of marginal probabilities, after composing the two local channels.
    nums=[]
    for i in range(L):
        l=(x>>((i-1)%L))&1; r=(x>>((i+1)%L))&1; c=(x>>i)&1
        b=4*l if l==r else (p if c else 4-p)
        nums.append(4*en+(ed-2*en)*b)
    den=4*ed
    return [prod(n if (y>>i)&1 else den-n for i,n in enumerate(nums)) for y in range(1<<L)]

def raw_baseline(L,x,p):
    # Independently branch each site using its neighbor rule; weight denominator 4^L.
    states=[1]
    for i in range(L):
        a=bool(x&(1<<((i-1)%L))); b=bool(x&(1<<((i+1)%L))); c=bool(x&(1<<i))
        if a==b: w0,w1=(0,4) if a else (4,0)
        elif c: w0,w1=4-p,p
        else: w0,w1=p,4-p
        states=[w*w0 for w in states]+[w*w1 for w in states]
    return states

def endpoint_baseline(L,a,k,p,d):
    if k in (0,L): return {interval(L,a,k):4**L}
    q=4-p if k<=L//2 else p
    base=interval(L,(a+1)%L,k-1)
    opts=((a-1)%L,(a+1+2*(k-1))%L)
    assert opts[0]!=opts[1] and not any(base&(1<<i) for i in opts)
    result={}
    for l,r in product((0,1),repeat=2):
        y=base|(l<<opts[0])|(r<<opts[1]); w=(q if l else 4-q)*(q if r else 4-q)*4**(L-2)
        assert y in d and guard(L,y)==d[y]
        result[y]=result.get(y,0)+w
    return result

def noise_weights(L,en,ed):
    weights=[en**m.bit_count()*(ed-en)**(L-m.bit_count()) for m in range(1<<L)]
    # Test unnormalized first-flip conditional weights exactly. For each nonempty mask,
    # multiply the first-flip numerator by remaining suffix weights; the conditional
    # denominator is ed^L-(ed-en)^L. No floating point.
    for m in range(1,1<<L):
        first=(m&-m).bit_length()-1
        suffix=m>>(first+1); j=suffix.bit_count(); rest=L-first-1
        assert weights[m]==(ed-en)**first*en*en**j*(ed-en)**(rest-j)
    assert sum(weights)==ed**L and sum(weights[1:])==ed**L-(ed-en)**L
    return weights

def noise_tensor(L,base,en,ed):
    # Apply one independent 2x2 bit-flip channel at a time, not a composed marginal.
    row=base[:]
    for i in range(L):
        b=1<<i
        for y in range(1<<L):
            if y&b: continue
            u,v=row[y],row[y|b]
            row[y]=(ed-en)*u+en*v
            row[y|b]=en*u+(ed-en)*v
    return row

def alternate(L,x,p,en,ed,d,weights):
    g=guard(L,x)
    if g is None: return noise_tensor(L,raw_baseline(L,x,p),en,ed),0,L*(1<<(L-1))
    baseline=endpoint_baseline(L,*g,p,d)
    assert all(w==raw_baseline(L,x,p)[y] for y,w in baseline.items())
    assert sum(baseline.values())==4**L
    row=[0]*(1<<L)
    for y,w in baseline.items():
        for m,v in enumerate(weights): row[y^m]+=w*v
    return row,len(baseline)*(1<<L),0

def main():
    t0=time.perf_counter(); rows=0; convolution=0; butterfly=0; roundtrips=0; groups=[]; two=[]
    for L in (3,5,7):
        d=dictionary(L); roundtrips+=len(d)
        for x in range(1<<L):
            assert guard(L,x)==d.get(x)
            if x in d: assert interval(L,*d[x])==x
        for p,en,ed in product((1,2,3), (0,1), (1,32,4)):
            if (en==0 and ed!=1) or (en==1 and ed==1): continue
            w=noise_weights(L,en,ed); A=[]; B=[]; count=0
            for x in range(1<<L):
                a=raw_oracle(L,x,p,en,ed); b,c,f=alternate(L,x,p,en,ed,d,w)
                assert a==b,(L,p,en,ed,x,next(i for i,(u,v) in enumerate(zip(a,b)) if u!=v))
                assert sum(a)==(4*ed)**L
                rows+=1;count+=1;convolution+=c;butterfly+=f
                A.append(a);B.append(b)
            groups.append(dict(L=L,p=f'{p}/4',e=f'{en}/{ed}',rows=count,intervals=len(d)))
            if (L,p,en,ed)==(5,1,1,32):
                for x in (1,3):
                    assert (guard(L,x) is not None)==(x==1)
                    aa=[sum(A[x][m]*A[m][y] for m in range(1<<L)) for y in range(1<<L)]
                    bb=[sum(B[x][m]*B[m][y] for m in range(1<<L)) for y in range(1<<L)]
                    assert aa==bb and sum(aa)==(4*ed)**(2*L)
                    two.append(dict(input=x,guard=guard(L,x),outputs=len(aa)))
    # Width-only countercontrol: equal weight, different labelled and width laws.
    L=7; p=1; a=raw_oracle(L,3,p,0,1);b=raw_oracle(L,5,p,0,1)
    def width(row): return [sum(v for y,v in enumerate(row) if y.bit_count()==k) for k in range(L+1)]
    assert width(a)!=width(b)
    r1=raw_oracle(L,1,p,0,1); r2=raw_oracle(L,2,p,0,1); assert width(r1)==width(r2) and r1!=r2
    out=dict(rows=rows,groups=groups,interval_roundtrips=roundtrips,endpoint_noise_terms=convolution,raw_noise_butterfly_pairs=butterfly,two_step=two,width_collision={'inputs':[3,5],'denominator':4**7,'width_numerators':[width(a),width(b)]},label_collision={'inputs':[1,2],'first_different_output':next(i for i,(a,b) in enumerate(zip(r1,r2)) if a!=b)},elapsed_seconds=time.perf_counter()-t0)
    print(json.dumps(out,indent=2))
if __name__=='__main__': main()
