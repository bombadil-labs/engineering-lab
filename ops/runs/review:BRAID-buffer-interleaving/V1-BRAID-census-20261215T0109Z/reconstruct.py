import itertools, collections, json, math
words=[w for n in range(7) for w in itertools.product((-1,1),repeat=n)]
contexts=[(C,b) for C in (2,3,4) for b in range(C+1)]
P={w:(0,*itertools.accumulate(w)) for w in words}
def oracle(u,v,C,b,witness=False):
    p,q=P[u],P[v]; reach={(0,0):''}; allok=True
    for i,x in enumerate(p):
        for j,y in enumerate(q):
            legal=0<=b+x+y<=C
            allok &= legal
            if legal and (i,j)!=(0,0):
                if (i-1,j) in reach: reach[i,j]=reach[i-1,j]+'u'
                elif (i,j-1) in reach: reach[i,j]=reach[i,j-1]+'v'
    end=reach.get((len(u),len(v)))
    if witness: return dict(E=end is not None,A=allok,schedule=end,reachable=sorted(reach))
    return end is not None,allok
def brute(u,v,C,b):
    vals=[]
    for left in itertools.combinations(range(len(u)+len(v)),len(u)):
        L=set(left); a,c=iter(u),iter(v); x=b; ok=True
        for k in range(len(u)+len(v)):
            x+=next(a) if k in L else next(c);ok &= 0<=x<=C
        vals.append(ok)
    return any(vals),all(vals)
def fmt(w):return ''.join('+' if x==1 else '-' for x in w)
def summary(w):
    p=P[w]; l,d,lo,hi=len(w),sum(w),min(p),max(p)
    return {'raw':w,'length_delta':(l,d),'extrema':(l,d,lo,hi),'runs':(l,d,lo,hi,int(bool(w))+sum(x!=y for x,y in zip(w,w[1:]))),'single_validity':(l,d,tuple(0<=b+lo and b+hi<=C for C,b in contexts))}
def main():
    E={};A={}; count=[0,0];small=0
    for u in words:
        e=bytearray();a=bytearray()
        for v in words:
            for C,b in contexts:
                x,y=oracle(u,v,C,b)
                assert y==(0<=b+min(P[u])+min(P[v]) and b+max(P[u])+max(P[v])<=C)
                if len(u)<=3 and len(v)<=3:
                    assert (x,y)==brute(u,v,C,b);small+=1
                e.append(x);a.append(y);count[0]+=x;count[1]+=y
        E[u]=bytes(e);A[u]=bytes(a)
    out={'words':len(words),'contexts':len(contexts),'cases':len(words)**2*len(contexts),'small_control_cases':small,'true_counts':count,'targets':{}}
    for name,S in [('E',E),('A',A)]:
        d={'classes':len(set(S.values())),'ideal_bits':math.ceil(math.log2(len(set(S.values())))),'representations':{}}
        for k in summary(()) :
            groups=collections.defaultdict(list)
            for w in words:groups[summary(w)[k]].append(w)
            bad=[g for g in groups.values() if len({S[w] for w in g})>1]
            r={'classes':len(groups),'ideal_bits':math.ceil(math.log2(len(groups))),'bad_fibers':len(bad),'exact_adequate':not bad}
            if bad:
                u=bad[0][0];v=next(v for v in bad[0] if S[u]!=S[v]);i=next(i for i,(x,y) in enumerate(zip(S[u],S[v])) if x!=y);p=words[i//len(contexts)];C,b=contexts[i%len(contexts)]
                r['witness']={'u':fmt(u),'v':fmt(v),'partner':fmt(p),'C':C,'b':b,'u_result':oracle(u,p,C,b,True),'v_result':oracle(v,p,C,b,True)}
            d['representations'][k]=r
        out['targets'][name]=d
    print(json.dumps(out,indent=2))
if __name__=='__main__':main()
