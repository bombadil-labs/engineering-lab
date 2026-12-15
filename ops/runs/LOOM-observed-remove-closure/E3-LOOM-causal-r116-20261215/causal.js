// Exact frozen LOOM fixture. Run: node causal.js
const result=(function census(){
  let visits=0, comparisons=0;
  const bump=(n=1)=>{visits+=n;if(visits>15000000)throw Error("visit ceiling")};
  const cmp=(n=1)=>{comparisons+=n;if(comparisons>15000000)throw Error("comparison ceiling")};
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  function model(n,nd){
    const edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);
    const m=edges.length,d=m*nd,N=3**d,pow=Array.from({length:d},(_,i)=>3**i);
    const tr=Array.from({length:N},(_,s)=>pow.map(p=>Math.floor(s/p)%3));
    const raw=tr.map(a=>a.join(""));
    const visible=tr.map(a=>edges.reduce((v,_,e)=>v+((a.slice(e*nd,(e+1)*nd).includes(1)?1:0)<<e),0));
    const counts=tr.map(a=>edges.map((_,e)=>a.slice(e*nd,(e+1)*nd).filter(x=>x===1).length).join(","));
    const counts2=tr.map(a=>edges.map((_,e)=>{let x=a.slice(e*nd,(e+1)*nd);return [x.filter(v=>v===1).length,x.filter(v=>v===2).length].join(":")}).join(","));
    function qmask(mask){if(n===2)return +(mask!==0);return +((mask&2)!==0||((mask&1)!==0&&(mask&4)!==0))}
    const Q=Uint8Array.from(visible,qmask);
    const sets=tr.map(a=>({A:new Set(a.map((v,i)=>v===1||v===2?i:-1).filter(i=>i>=0)),T:new Set(a.map((v,i)=>v===2?i:-1).filter(i=>i>=0))}));
    function setQuery({A,T}){const adj=Array.from({length:n},()=>[]);for(const i of A)if(!T.has(i)){let [x,y]=edges[Math.floor(i/nd)];adj[x].push(y);adj[y].push(x)}const seen=new Set([0]),stack=[0];while(stack.length){for(const v of adj[stack.pop()])if(!seen.has(v)){seen.add(v);stack.push(v)}}return +seen.has(n-1)}
    function setCode({A,T}){let v=0;for(let i=0;i<d;i++)v+=pow[i]*(T.has(i)?2:A.has(i)?1:0);return v}
    const J=new Uint16Array(N*N), R=new Uint16Array(N*m);
    for(let s=0;s<N;s++){
      bump(2);assert(Q[s]===setQuery(sets[s]),"state Q mismatch");
      for(let h=0;h<N;h++){
        let u=0;for(let k=0;k<d;k++)u+=pow[k]*Math.max(tr[s][k],tr[h][k]);J[s*N+h]=u;
        let z={A:new Set([...sets[s].A,...sets[h].A]),T:new Set([...sets[s].T,...sets[h].T])};
        bump(4);assert(u===setCode(z)&&Q[u]===setQuery(z),"merge control mismatch "+[n,nd,s,h]);
      }
      for(let e=0;e<m;e++){
        let u=s;for(let k=e*nd;k<(e+1)*nd;k++)if(tr[s][k]===1)u+=pow[k];
        R[s*m+e]=u;const z={A:new Set(sets[s].A),T:new Set(sets[s].T)};
        for(let k=e*nd;k<(e+1)*nd;k++)if(z.A.has(k))z.T.add(k);
        bump(2);assert(u===setCode(z),"remove control mismatch");
      }
    }
    // Check both a concurrent unseen dot and replay of the removed dot.
    const removed=R[1*m],replay=J[removed*N+1];
    bump();assert(replay===removed,"replayed observed dot resurrected");
    let concurrent=null;if(nd===2){concurrent=J[removed*N+3];bump();assert(tr[concurrent][0]===2&&tr[concurrent][1]===1,"concurrent unseen dot lost")}
    const classKeys=(keys)=>{const a=new Uint16Array(N),map=new Map();for(let s=0;s<N;s++){cmp();let v=keys[s];if(!map.has(v))map.set(v,map.size);a[s]=map.get(v)}return {a,k:map.size}};
    // Exact column-by-column partition refinement, with injective integer keys.
    // One numeric signature lookup counted per state per column.
    function partition(seed,width,value,base){
      let a=Uint16Array.from(seed),k=new Set(a).size;
      for(let col=0;col<width;col++){
        const map=new Map(),b=new Uint16Array(N);
        for(let s=0;s<N;s++){cmp();let key=a[s]*base+value(s,col);if(!map.has(key))map.set(key,map.size);b[s]=map.get(key)}
        a=b;k=map.size;
      }return {a,k}
    }
    let P=partition(Q,N,(s,h)=>Q[J[s*N+h]],2);
    function action(s,i){bump();return i<N?J[s*N+i]:R[s*m+i-N]}
    let hist=[P],current=P;
    while(true){const next=partition(current.a,N+m,(s,i)=>current.a[action(s,i)],N);
      if(next.k===current.k)break;
      assert(next.k>current.k,"non-refining quotient");hist.push(next);current=next;
    }
    function firstWitness(a,b){for(let h=0;h<N;h++){cmp();bump(2);let qa=Q[J[a*N+h]],qb=Q[J[b*N+h]];if(qa!==qb)return {partner:raw[h],outputs:[qa,qb]}}return null}
    const bits=k=>Math.ceil(Math.log2(k));
    function verifySummary(name,cl){
      let qWitness=null,mergeWitness=null,removeWitness=null,firstMergeOutputWitness=null;
      const reps=new Map(),sizes=new Map();
      for(let s=0;s<N;s++){
        const k=cl.a[s];sizes.set(k,(sizes.get(k)||0)+1);
        if(!reps.has(k)){reps.set(k,s);continue}
        const t=reps.get(k);
        cmp();if(!qWitness&&Q[s]!==Q[t])qWitness={states:[raw[t],raw[s]],outputs:[Q[t],Q[s]]};
        cmp();if(!firstMergeOutputWitness&&P.a[s]!==P.a[t])firstMergeOutputWitness={states:[raw[t],raw[s]],...firstWitness(t,s)};
        // Check all transition columns for every member vs its class representative.
        for(let h=0;h<N;h++){
          const u=J[t*N+h],v=J[s*N+h];bump(2);cmp();
          if(!mergeWitness&&cl.a[u]!==cl.a[v])mergeWitness={states:[raw[t],raw[s]],partner:raw[h],successors:[raw[u],raw[v]]};
        }
        for(let e=0;e<m;e++){
          const u=R[t*m+e],v=R[s*m+e];bump(2);cmp();
          if(!removeWitness&&cl.a[u]!==cl.a[v])removeWitness={states:[raw[t],raw[s]],edge:edges[e],successors:[raw[u],raw[v]]};
        }
      }
      let distribution={};for(const size of sizes.values())distribution[size]=(distribution[size]||0)+1;
      return {name,classes:cl.k,bits:bits(cl.k),sizeHistogram:distribution,observationAdequate:!qWitness,allMergeQueriesAdequate:!firstMergeOutputWitness,mergeClosed:!mergeWitness,removeClosed:!removeWitness,qWitness,mergeOutputWitness:firstMergeOutputWitness,mergeWitness,removeWitness};
    }
    const summaries=[verifySummary("raw",classKeys(raw)),verifySummary("visible mask",classKeys(visible)),verifySummary("live counts",classKeys(counts)),verifySummary("live and removed counts",classKeys(counts2)),verifySummary("merge query quotient",P),verifySummary("reusable remove quotient",current)];
    assert(summaries[4].allMergeQueriesAdequate&&summaries[4].mergeClosed,"merge quotient invalid");
    assert(summaries[5].allMergeQueriesAdequate&&summaries[5].mergeClosed&&summaries[5].removeClosed,"closure verification failed");
    let split=null;if(hist.length>1){
      let representatives=new Map();outer:for(let s=0;s<N;s++){let k=P.a[s];if(!representatives.has(k))representatives.set(k,s);else{let t=representatives.get(k);if(hist[1].a[t]!==hist[1].a[s]){for(let i=0;i<N+m;i++){let u=action(t,i),v=action(s,i);cmp();if(P.a[u]!==P.a[v]){split={states:[raw[t],raw[s]],operation:i<N?{merge:raw[i]}:{remove:edges[i-N]},successors:[raw[u],raw[v]],...firstWitness(u,v)};break outer}}}}}
      assert(split&&split.outputs[0]!==split.outputs[1],"split lacks witness")
    }
    return {n,nd,N,edges,rawEncoding:{idealBits:bits(N),fixedTwoBitsPerDot:2*d},controls:{stateQueries:N,mergePairs:N*N,removePairs:N*m,replay:{removed:raw[removed],merged:raw[replay]},concurrent:concurrent===null?null:raw[concurrent]},refinementClasses:hist.map(x=>x.k),summaries,split,illustrativeDictionary:{mergeClassPackedBytes:Math.ceil(N*bits(P.k)/8),closedClassPackedBytes:Math.ceil(N*bits(current.k)/8),closedFixedRawPartnerTransitionPackedBytes:Math.ceil(current.k*(N+m)*bits(current.k)/8),closedClassPartnerTransitionPackedBytes:Math.ceil(current.k*(current.k+m)*bits(current.k)/8)}}
  }
  const result={controls:[model(2,1),model(2,2),model(3,1)],primary:model(3,2)};
  return {...result,visits,signatureLookupsAndComparisons:comparisons,resourceCeilings:{visits:15000000,signatureLookupsAndComparisons:15000000,memoryMiB:256}}
})();
console.log(JSON.stringify(result,null,2));
