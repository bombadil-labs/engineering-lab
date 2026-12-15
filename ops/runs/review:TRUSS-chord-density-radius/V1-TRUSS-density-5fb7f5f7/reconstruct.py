import json,collections
def edges(n,starts=None,dense=False):
    return sorted({tuple(sorted((i,(i+1)%n))) for i in range(n)}|({tuple(sorted((i,(i+2)%n))) for i in (range(n) if dense else starts or [])}))
def adj(n,es):
    a=[[] for _ in range(n)]
    for u,v in es:a[u].append(v);a[v].append(u)
    return a
def distances(a,s):
    d={i:0 for i in s};q=collections.deque(s)
    while q:
        u=q.popleft()
        for v in a[u]:
            if v not in d:d[v]=d[u]+1;q.append(v)
    return d
def analyze(n,es,u,v,cert=False):
    a=adj(n,es);colors={};comp={};bip=[];members=[]
    for s in range(n):
        if s in colors:continue
        c=len(bip);bip.append(True);members.append([]);colors[s]=1;comp[s]=c;q=[s]
        for x in q:
            members[c].append(x)
            for y in a[x]:
                if y not in colors:colors[y]=-colors[x];comp[y]=c;q.append(y)
                elif colors[y]==colors[x]:bip[c]=False
    bad=[]
    for c in {comp[u],comp[v]}:
        bal=sum(colors[x] for x in (u,v) if comp[x]==c)
        if bip[c] and bal:bad.append(c)
    if cert and bad:
        c=bad[0];z=[colors[x] if comp[x]==c else 0 for x in range(n)]
        assert all(z[x]+z[y]==0 for x,y in es) and z[u]+z[v]!=0
    elif cert:
        def walk(s,t):
            start=(s,0);end=(t,1);q=[start];prev={start:None}
            for x,k in q:
                if (x,k)==end:break
                for y in a[x]:
                    nxt=(y,1-k)
                    if nxt not in prev:prev[nxt]=(x,k);q.append(nxt)
            assert end in prev
            w=[];cur=end
            while cur is not None:w.append(cur[0]);cur=prev[cur]
            return w[::-1]
        co=collections.Counter()
        ws=[(walk(u,v),2)] if comp[u]==comp[v] else [(walk(u,u),1),(walk(v,v),1)]
        for w,scale in ws:
            for j,(x,y) in enumerate(zip(w,w[1:])):co[tuple(sorted((x,y)))]+=scale*(-1)**j
        z=[0]*n
        for (x,y),c in co.items():z[x]+=c;z[y]+=c
        assert z==[2*int(x in (u,v)) for x in range(n)]
    return not bad,n-sum(bip)
def run():
    rows=[];calls=0;certs=0;gaps=0;dense_checks=0
    for n in (12,24,48,96):
        fam=[('bare',edges(n)),('dense',edges(n,dense=True))]
        for k in (2,4,8):
            if 3*k<=n:
                fam.extend([(f'cluster{k}',edges(n,[3*j for j in range(k)])),(f'spread{k}',edges(n,[j*n//k for j in range(k)]))])
        seen=set()
        for name,es in fam:
            sig=tuple(es)
            if sig in seen:continue
            seen.add(sig);a=adj(n,es);rads=[];full=0;full_far=0;details=[]
            chords=[(x,y) for x,y in es if (y-x)%n not in (1,n-1)];ce=set(sum(([x,y] for x,y in chords),[]))
            for u,v in es:
                d=distances(a,[u,v]);surv=[e for e in es if e!=(u,v)];ok,rank=analyze(n,surv,u,v);calls+=1;assert ok
                for r in range(max(d.values())+1):
                    sub=[(x,y) for x,y in surv if max(d[x],d[y])<=r]
                    feasible,_=analyze(n,sub,u,v);calls+=1
                    if feasible:break
                assert feasible
                analyze(n,sub,u,v,True);calls+=1;certs+=1
                if r>0:
                    prev=[(x,y) for x,y in surv if max(d[x],d[y])<r];assert not analyze(n,prev,u,v,True)[0];calls+=1;certs+=1
                if ce and (v-u)%n in (1,n-1):
                    b=min(d[x] for x in ce)
                    if b>0:assert r>=min(b,max(d.values()));gaps+=1
                if name=='dense':assert r==1;dense_checks+=1
                full+=rank==n;full_far+=rank==n and r>1;rads.append(r);details.append([u,v,r,rank])
            rows.append(dict(n=n,family=name,edges=len(es),max_radius=max(rads),full_rank=full,full_rank_far=full_far,details=details))
    totals=dict(architectures=len(rows),losses=sum(x['edges'] for x in rows),full_rank=sum(x['full_rank'] for x in rows),full_rank_far=sum(x['full_rank_far'] for x in rows),calls=calls,certificates=certs,gap_controls=gaps,dense_checks=dense_checks)
    return dict(totals=totals,rows=rows)
if __name__=='__main__':
    r=run();print(json.dumps(r,sort_keys=True,separators=(',',':')))
