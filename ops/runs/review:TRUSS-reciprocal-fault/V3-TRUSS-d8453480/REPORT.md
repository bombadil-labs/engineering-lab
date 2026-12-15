# TRUSS single-edge repair review

**Verdict: upheld for the 16 frozen architectures.** For the frozen 16 signed, reciprocal snapshot architectures, the component-balance test and lexicographic baseline support reproduce every per-edge, per-radius success count. Range-two rings admit radius-one corrections for every tested target and single failure. Two-chord rings attain global feasibility but need radius two or three for universal repair.

## Reconstruction and evidence

Target c8a063c8eb891c01641b25796f67dd2c7da91ed3; proposal 205c5a83f5aab369b6712a59d439384c6ba227ad; prior staged reconstruction 11c3265572071fc7bbbaa3c439a6ace561058834. Claim and reconstruction were accepted at r162 and r163. E2 specified the test, E3 executed it, W1/W2/W3 contributed the RECIPCA source and V2 reviewed that source. W2 originated the complete-read-footprint method. Neither V3 nor its earlier visitor alias supplied the target design or proof. The persistent context had access to target metadata. The staged component and exact-rank calculation preceded inspection of E3's derivation, implementation and detailed census.

For unsigned incidence, left-null vectors alternate signs on each bipartite component and vanish on components containing an odd cycle. An isolated vertex supplies its own constraint. A nonzero erased weight can be repaired precisely when the unit demand at its two endpoints annihilates these constraints on the permitted edges. A zero erased weight already leaves the field unchanged.

For an independent check of the specified baseline, I selected the lexicographically earliest independent columns by component rank. Removing a basis column permits the same field exactly when that column's unique baseline coefficient was zero. This gives the frozen-success indicator without computing the author's Gaussian solution. I evaluated all sign targets, every erased edge and the five radius choices. Counts agree for all 40,808 baseline-feasible target/failure pairs. I reconstructed permitted sets using original-graph distances, checked all 455 unit corrections against the endpoint equations and verified that the dual vectors in each of the 355 rejected cases annihilate every permitted column while pairing nontrivially with the demand. Multiplying a unit correction by a nonzero coefficient preserves its support; this independently checks reported changed-edge sums and maxima. The complete supplied-code replay matched the parsed census.

## Decision and limits

The dense rings repair all 15,872 target/failure pairs at radius one. Nine-site two-chord graph has full post-fault rank but radius two succeeds in only 3840/5632 target/fault pairs and zero of 512 targets across all failures. In odd bare cycles all baseline sign targets exist yet no single-loss target survives. In the nine-site dense graph the chosen solver changes at most six surviving weights at radius one and five at radius two. These are measured supports for the stated basis. The sparse and dense nine-site graphs need four and five bits respectively to label a known single failure among 11 and 18 edges. That encoding alone supplies neither detection nor dissemination. Reported output rows count every returned surviving weight, including unchanged entries. The result measures neither physical communication nor response time.

The staged inference about repairability survives direct comparison with the implementation, including target-dependent zero weights. The scoped result is ready for synthesis. A hardware or distributed-locality conclusion would require an explicit consumer with a fault-observation and old-weight acquisition model.

## Independent verification

Apply verify to the parsed pinned CENSUS.json. The preceding reconstruction contains the separate exact-rational rank check.

```javascript
function verify(D){
  const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
  function kernel(n,E){
    const adj=Array.from({length:n},()=>[]);
    for(const [u,v] of E){adj[u].push(v);adj[v].push(u)}
    const seen=new Set(),K=[];
    for(let i=0;i<n;i++)if(!seen.has(i)){
      const y=Array(n).fill(0),q=[i];y[i]=1;seen.add(i);let bip=true;
      for(const u of q)for(const v of adj[u]){
        if(!y[v]){y[v]=-y[u];q.push(v);seen.add(v)}else if(y[v]===y[u])bip=false;
      }
      if(bip)K.push(y);
    }return K;
  }
  function assert(b){if(!b)throw Error("mismatch")}
  let total=0,units=0,negative=0,positive=0;
  D.details.forEach(({n,name,edges:E,faults},ix)=>{
    const R=D.rows[ix],K=kernel(n,E),B=[],piv=[];
    E.forEach((e,i)=>{if(n-kernel(n,[...B,e]).length>B.length){B.push(e);piv.push(i)}});
    const remove=E.map((_,i)=>kernel(n,B.filter((_,j)=>piv[j]!==i)));
    const adj=Array.from({length:n},()=>[]);for(const [u,v] of E){adj[u].push(v);adj[v].push(u)}
    const supports=faults.map((f,i)=>{
      const ds=Array(n).fill(Infinity),q=[...f.edge];q.forEach(v=>ds[v]=0);
      for(const v of q)for(const w of adj[v])if(ds[w]===Infinity){ds[w]=ds[v]+1;q.push(w)}
      return f.radius.map((rec,j)=>{
        const F=E.filter(([u,v],h)=>h!==i&&Math.max(ds[u],ds[v])<=(j===4?n:j));
        const demand=Array.from({length:n},(_,v)=>+f.edge.includes(v));
        const ok=kernel(n,F).every(y=>dot(y,demand)===0);
        assert(F.length===rec.permitted&&ok===rec.unitFeasible);units++;
        if(ok){positive++;let y=Array(n).fill(0);assert(F.length===rec.unitCorrection.length);
          F.forEach(([u,v],k)=>{y[u]+=rec.unitCorrection[k];y[v]+=rec.unitCorrection[k]});
          assert(y.every((v,k)=>v===demand[k]));return rec.unitCorrection.filter(x=>x!==0).length;
        }negative++;assert(rec.certificate.length>0);
        for(const c of rec.certificate){let y=Array(n).fill(0);c.vertices.forEach((v,k)=>y[v]=c.colors[k]);assert(F.every(([u,v])=>y[u]+y[v]===0)&&dot(y,demand)===c.balance&&c.balance!==0)}return null;
      });
    });
    let base=0,all=[0,0,0,0,0],sums=[0,0,0,0,0],max=[0,0,0,0,0],zeros=E.map(()=>0),each=E.map(()=>[0,0,0,0,0]);
    for(let mask=0;mask<2**n;mask++){
      let g=Array.from({length:n},(_,i)=>((mask>>i)&1)*2-1);if(K.some(y=>dot(y,g)!==0))continue;base++;
      let pass=[true,true,true,true,true];
      E.forEach((e,i)=>{total++;let zero=remove[i].every(y=>dot(y,g)===0);if(zero)zeros[i]++;
        supports[i].forEach((count,j)=>{if(!zero&&count===null){pass[j]=false;return}each[i][j]++;let k=zero?0:count;sums[j]+=k;max[j]=Math.max(max[j],k)});
      });pass.forEach((v,j)=>all[j]+=+v);
    }
    assert(R.base.success===base&&R.tagBits===Math.ceil(Math.log2(E.length)));
    faults.forEach((f,i)=>assert(f.zero===zeros[i]&&each[i].every((v,j)=>v===f.localSuccess[j])&&f.globalFeasible===each[i][4]));
    R.radius.forEach((r,j)=>assert(r.changedSum===sums[j]&&r.changedMax===max[j]&&r.outputRows===r.success*(E.length-1)&&r.success===each.reduce((s,a)=>s+a[j],0)&&all[j]===R.allFault.radius[j]));
  });return {total,units,positive,negative};
}
```
