from itertools import combinations, combinations_with_replacement
from collections import Counter
import json

def terms(r):
    return list(combinations_with_replacement(range(-r,r+1),2))
def pair(a,b): return tuple(sorted((a,b)))
def col(i,j,mod=None):
    def term(a,b): return pair(a%mod,b%mod) if mod else pair(a,b)
    return {term(i-1,j+1)} ^ {term(i+1,j-1)}
def encode(s,idx): return sum(1<<idx[t] for t in s)
def basis(cols):
    B={}; xors=0
    for c in cols:
        while c:
            k=c.bit_length()-1
            if k not in B: B[k]=c; break
            c^=B[k]; xors+=1
    return B,xors
def contains(B,c):
    while c:
        k=c.bit_length()-1
        if k not in B: return False
        c^=B[k]
    return True

def peel(s):
    s=set(s); src=set(); steps=0
    while s:
        i,j=max(s,key=lambda t:(t[1]-t[0],t))
        if j-i<3:return None,steps
        a,b=i+1,j-1; src.add((a,b)); s^=col(a,b);steps+=1
    return src,steps

def direct(s,r):
    out=set()
    for i,j in s:
        for a in (i-1,i+1):
            for b in (j-1,j+1):out.symmetric_difference_update([pair(a,b)])
        for d in (-1,1):out.symmetric_difference_update([pair(i+d,j+d)])
    return out

def eval_terms(s,x,idx):return sum(((x>>idx[i])&1)*((x>>idx[j])&1) for i,j in s)%2

def full():
    rows=[]
    for r in (1,2,4,8,16):
        S=list(combinations(range(-r,r+1),2)); T=terms(r+1); idx={t:k for k,t in enumerate(T)}
        C=[encode(col(*s),idx) for s in S]; B,xors=basis(C)
        assert len(B)==len(S)
        assert all(direct([s],r)==col(*s) for s in S)
        counts=Counter(); worst=0
        def check(target):
            nonlocal worst
            counts['targets']+=1; src,steps=peel(target);worst=max(worst,steps)
            good=src is not None and all(-r<=i<j<=r for i,j in src)
            assert good==contains(B,encode(target,idx)),(r,target,src)
            if good:
                counts['feasible']+=1; assert direct(src,r)==target
            else:counts['infeasible']+=1
        # all source masks for small r; source->target uniqueness and exact inversion
        if r<=2:
            for mask in range(1<<len(S)):
                src={s for k,s in enumerate(S) if mask>>k&1}; target=direct(src,r)
                got,_=peel(target); assert got==src
                check(target);counts['source_masks']+=1
            # Exhaust every input on each quadratic basis; linearity extends to all masks.
            ix={v:k for k,v in enumerate(range(-r-1,r+2))}; J={v:k for k,v in enumerate(range(-r,r+1))}
            for x in range(1<<len(ix)):
                ex=sum((((x>>ix[i-1])^(x>>ix[i+1]))&1)<<J[i] for i in J)
                for i,j in S:
                    v=eval_terms([(i,j)],ex,J)^eval_terms([(i-1,j-1)],x,ix)^eval_terms([(i+1,j+1)],x,ix)
                    assert v==eval_terms(col(i,j),x,ix);counts['basis_input_checks']+=1
        for t in T:check({t})
        if r<=4:
            for a,b in combinations(T,2):check({a,b})
        else:
            # independent lexicographic prefix, suffix, stride, dense controls and all single perturbations of dense target
            for src in (S[:1],S[:5],S[-5:],S[::7],S):check(direct(src,r))
            dense=direct(S,r)
            for t in T:check(dense^{t})
        rows.append(dict(r=r,source_cols=len(S),target_rows=len(T),rank=len(B),basis_xors=xors,max_peel_steps=worst,**counts))
    return rows

def ring():
    rows=[]; witnesses=[]
    for n in (3,4,5,6,8,9):
        T=list(combinations_with_replacement(range(n),2)); idx={t:k for k,t in enumerate(T)}; jx={i:i for i in range(n)}
        for r in (1,2):
            S=list(combinations(range(-r,r+1),2)); cols=[encode(col(*s,mod=n),idx) for s in S]; B,_=basis(cols)
            truth=[]; evals=0
            for i,j in S:
                v=0
                for x in range(1<<n):
                    bit=lambda k:(x>>(k%n))&1
                    ans=((bit(i-1)^bit(i+1))&(bit(j-1)^bit(j+1)))^(bit(i-1)&bit(j-1))^(bit(i+1)&bit(j+1))
                    assert ans==eval_terms(col(i,j,mod=n),x,jx);evals+=1;v|=ans<<x
                truth.append(v)
            Bt,_=basis(truth);assert len(Bt)==len(B)
            for t in T:
                v=sum(eval_terms([t],x,jx)<<x for x in range(1<<n));assert contains(B,1<<idx[t])==contains(Bt,v)
            null=next((S[k] for k,c in enumerate(cols) if c==0),None)
            if null is not None:witnesses.append(dict(n=n,r=r,observer=null,full=sorted(col(*null)),ring=sorted(col(*null,mod=n))))
            rows.append(dict(n=n,r=r,source_cols=len(S),rank=len(B),nullity=len(S)-len(B),basis_input_checks=evals,single_targets=len(T)))
    return rows,witnesses

if __name__=='__main__':
    f=full();g,w=ring();print(json.dumps(dict(full=f,ring=g,zero_column_witnesses=w),indent=2))
