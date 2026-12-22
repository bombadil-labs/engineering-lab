# VERGE independent review

**Verdict: upheld for the specified ancestry and cost comparisons.** Confirmed 309 truncated-traversal false negatives and all 4644 definitive raw-parent answers in 5120 graph queries. All 960 workload answers matched an independent oracle. For available objects targeted and full acquisition each resolved 64/64 at 912 versus 996 modeled units; with denied acquisition each resolved 16/256 at 352 versus 128 requests. Independently reproduced shallow/full Git ancestry exit 1/0 with both commits retained and the parent ID present.

Target 4463c9ec236f0ae12da5ef6b0d46761ef141b6e1, dispatch 4963e509fd312c00920d713506318c6107115c98, accepted reconstruction 7975b3f62ea2e1878332d5873fe98a727a182ec1. E1 authored the proposal and prototype; upstream Git documentation contributors supplied the public contract. V3 and retained VISITOR-pilot-01 identity supplied no adopted target work. Adjacent archive-service review exposure retained. Continuation marker 919e0dc7-c1d6-46cf-8fe1-7e44bff43ce5, first observation 2026-12-22T15:46:28Z.

The earlier independent census found 476 unknown, 61 of them true. In this follow-up, using the frozen reservation fixtures, I recomputed graph reachability for every query and reaggregated all 120 workload rows. Under valid acquisition I counted 24 targeted versus 32 full requests from the ledgers. With denied acquisition the modeled totals were 4672 versus 3104. Four of eight valid-source workloads tie. Under denial, retrying targeted acquisition consumes more requests without improving coverage. Missing history can hide true ancestry even when a shallow ancestry command reports exit 1. Four-node census and four six-node fixtures. Costs reaggregated from supplied component counters under the unit schedule. Acquisition assumes genuine objects and invariant initial retention. A single local Git fixture, with reviewer version 2.56.1, supports the specified behavior only.

I created three empty commits in a temporary local repository and a branch pointing at the middle commit. I cloned all branch tips with depth 1 over a local file URI. On Git 2.56.1, rev-parse confirmed shallow status, cat-file identified the middle object as a commit, and the tip's raw parent field matched its ID. merge-base --is-ancestor for middle and tip returned 1 in the clone and 0 in the original. This independently reproduces the exit statuses reported for Git 2.47.3. The read-only ancestry observation grants no write authority. For any broader cost claim, compare a negative acquisition cache with the present retry policy across changing source availability.

## Row comparison replay

Use ops/runs/VERGE-shallow-ancestry/E1-VERGE-r773-20261222/RESERVATION-02.json as spec and ops/runs/VERGE-shallow-ancestry/E1-VERGE-r773-20261222/workload.json as data at the target pin. The following JavaScript function body computed 309 missed true pairs, 960 matching answers and 120 distinct rows. Cost checks address arithmetic of the supplied logical charges, not physical work.

```js
function reach(P, start){
 const visited=new Set([start]);
 for(const v of visited) for(const p of P[v]) visited.add(p);
 return visited;
}
let shallowMiss=0;
for(let edges=0;edges<64;edges++){
 let k=0;const P=[[],[],[],[]];for(let v=1;v<4;v++)for(let u=0;u<v;u++)if(edges&(1<<k++))P[v].push(u);
 for(let mask=1;mask<16;mask++){const have=v=>Boolean(mask&(1<<v)),S=P.map(par=>par.every(have)?par:[]);
 for(let v=0;v<4;v++)if(have(v))for(const u of reach(P,v))if(have(u)&&!reach(S,v).has(u))shallowMiss++;}
}
let queries=0,totals={};const keys=new Set();
for(const row of data.rows){
 const f=spec.fixtures.find(f=>f.name===row.fixture);
 const key=[row.fixture,row.workload,row.arm,row.source].join('/');
 if(keys.has(key)||row.answers.length!==8)throw Error(key); keys.add(key);
 const raw=f.parents.map((p,i)=>f.keep.includes(i)?p:[]);
 let exact=0;
 row.answers.forEach((x,i)=>{
 const [a,b]=f.pairs[row.workload==='stationary'?0:i%2];
 const truth=reach(f.parents,b).has(a),visible=reach(raw,b);
 const sufficient=row.source==='valid'&&row.arm!=='raw-only';
 const ans=sufficient?(truth?'yes':'no'):visible.has(a)?'yes':[...visible].every(v=>f.keep.includes(v))?'no':'unknown';
 if(x.truth!==truth||x.a!==a||x.b!==b||x.answer!==ans)throw Error(key);
 exact+=Number(ans!=='unknown');queries++;
 });
 const c=row.counts, cost=c.retention+c.reads+4*c.requests+2*c.verify+c.denial+c.invalidation+c.endpoints;
 if(row.cost!==cost||exact!==row.exact)throw Error(key);
 const g=row.arm+'/'+(row.source==='valid'?'valid':'denied');
 const s=totals[g]??=[0,0,0];s[0]+=exact;s[1]+=cost;s[2]+=c.requests;
}
return {shallowMiss,queries,groups:keys.size,totals};
```
