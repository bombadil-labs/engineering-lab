# V1 independent reconstruction — RAMP capability switching

Target f4194d4169e62dd44694578fa371601dafc5e03f; admission V1-claim-RAMP-switching-r616-3cf50167 accepted at canonical revision 617 (d797f6d0a6ad446bc1a0d25c1e857e8d04763b71). Dispatch 347bf0ae28d7e90f6c9c83911e48be2a31ec9c17. Invocation marker f243e8d4-1fcb-4596-acef-772b27327311; first available clock 2026-12-20T03:09:36Z. Runtime effort and physical invocation identity unknown. Prior terminal scheduler report matched prior admission marker; exact target provenance as recorded in accepted claim. No new conflict identified. Scope and contributor metadata exposed; not a fresh context or fully blind; target reasoning/code not deliberately read in this wake.

## Reconstruction

Set D=lcm(1..N) and q=2X. The numerator of R over 2D is q*A(k)-2D*B(k) if A(k)=sum D*f(i)/i and B(k)=sum f(i). Direct independent numerator is sum over q>2i of (q-2i)*f(i)*D/i. At q=2i the inclusion convention contributes zero. Adjacent paired prefixes recover f(i) from B differences and independently check A differences. Fenwick prefix read plus adjacent differences is another exact inverse, although not necessarily the cheapest. Rebuilding from decoded source and checking against a separately maintained oracle is mandatory; the oracle is test apparatus, not a persistent coefficient sidecar in the modeled representation.

Executed the following independent JS in the available local tool runtime. It exhausts all 81 four-phase representation paths for each of the six frozen N16 phase orders; queries and edits use the global event index, with each E edit followed by its own indexed query. All 3 representations are implemented separately. Exact source decode and rebuilt target check on conversion, final decode at every phase. Initial construction is direct from the frozen input for the first mode, not a free transition from a fixed first mode. Results:

```json
{
  "N": 16,
  "D": "720720",
  "paths": 486,
  "queries": 45360,
  "edits": 16848,
  "conversions": 972,
  "lateMomentWitness": {
    "sum": "0",
    "weightedSum": "0",
    "R2": "1"
  }
}
```

Replay: run the following function and print reconstruct(). No external packages. This is a correctness-only control, not the target's accounting implementation. No measured resource or tariff claim; bounded 486 paths x128 events, N16 only, no paid compute. The operation count in the target's metering convention is not measured; loops are small and fixed, integer magnitudes far below 8192 bits. No N64/N128, invalid API input, serialized payload or bit-width tariff checks in this checkpoint.

```js
function reconstruct(){
 const N=16, modes=["D","P","F"], orders=["SESE","ESES","ULUL","LLES","SSSS","EEEE"];
 const gcd=(a,b)=>b?gcd(b,a%b):a;let D=1n;for(let n=1n;n<=BigInt(N);n++)D=D*n/gcd(D,n);
 const w=i=>D/BigInt(i), initial=()=>Array.from({length:N+1},(_,i)=>i?BigInt((17*i+3)%11-5):0n);
 const pair=(a,b)=>[a[0]+b[0],a[1]+b[1]], zero=()=>[0n,0n];
 function build(f,m){if(m==="D")return f.slice();let a=Array.from({length:N+1},zero);for(let i=1;i<=N;i++){const x=[f[i]*w(i),f[i]];if(m==="P")a[i]=pair(a[i-1],x);else for(let j=i;j<=N;j+=j&-j)a[j]=pair(a[j],x);}return a;}
 function pref(a,m,k){if(m==="P")return a[k];let v=zero();if(m==="D"){for(let i=1;i<=k;i++)v=pair(v,[a[i]*w(i),a[i]]);}else for(let j=k;j>0;j-=j&-j)v=pair(v,a[j]);return v;}
 function decode(a,m){if(m==="D")return a.slice();let f=[0n],prev=zero();for(let i=1;i<=N;i++){const q=pref(a,m,i),d=q[1]-prev[1];if(q[0]-prev[0]!==d*w(i))throw Error("inconsistent pair");f.push(d);prev=q;}return f;}
 function edit(a,m,i,d){if(m==="D")a[i]+=d;else{let x=[d*w(i),d];for(let j=i;j<=N;j+=m==="P"?1:j&-j)a[j]=pair(a[j],x);}}
 function query(a,m,q){let k=Math.min(N,Math.floor(q/2));let v=pref(a,m,k);return BigInt(q)*v[0]-2n*D*v[1];}
 function oracle(f,q){let y=0n;for(let i=1;i<=N;i++){if(q>2*i)y+=f[i]*BigInt(q-2*i)*w(i);}return y;}
 let queries=0,edits=0,conversions=0,paths=0;const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 for(const order of orders)for(let code=0;code<81;code++){
  let f=initial(),m=modes[code%3],a=build(f,m),t=0,c=code;paths++;
  for(const phase of order){
   let next=modes[c%3];c=Math.floor(c/3);
   if(next!==m){let g=decode(a,m);if(!eq(g,f))throw Error("source decode");a=build(g,next);if(!eq(decode(a,next),f))throw Error("target decode");m=next;conversions++;}
   for(let j=0;j<32;j++,t++){
    if(phase==="U"||(phase==="E"&&j%2===0)){let i=1+(37*t+11)%N,d=BigInt((13*t+7)%9-4);f[i]+=d;edit(a,m,i,d);edits++;}
    else{let q=phase==="L"?2*(N+1):1+(53*t+9)%(2*N+2);if(query(a,m,q)!==oracle(f,q))throw Error("query mismatch");queries++;}
   }
   if(!eq(decode(a,m),f))throw Error("boundary mismatch");
  }
 }
 const f=Array(N+1).fill(0n);f[1]=1n;f[2]=-4n;f[3]=3n;const a=build(f,"P");const late=pref(a,"P",N);if(late.some(x=>x!==0n)||oracle(f,4)!==2n*D)throw Error("witness");
 return {N,D:String(D),paths,queries,edits,conversions,lateMomentWitness:{sum:"0",weightedSum:"0",R2:"1"}};
}
console.log(reconstruct());
```

## Cost and contrary controls to compare next

For frozen phase j, mode b, let S_j(b) be service cost, C_j(a,b) the full conversion cost from the actual logical boundary state, including source decode, target construction, overlap accounting (if tariffed), oracle acquisition and validation, and K(b) initial construction. Then dp_0(b)=K(b)+S_0(b); dp_j(b)=S_j(b)+min_a(dp_{j-1}(a)+C_j(a,b)). This is exact only if future service/transition cost is determined by current representation and logical coefficients (no path-dependent hidden state, sunk shared preprocessing, or unpriced sidecar). A separate planning cost is not automatically included. Min fixed cost is a feasible path, so offline execution cost cannot exceed it under identical initial and cost conventions; strict superiority is not guaranteed. Compare all 81 paths with DP and distinguish execution lower bound from total online cost.

Minimal synthetic contrary example for the causal past-excess trigger: two phases, direct and Fenwick, initial direct; phase one direct service 10 vs Fenwick 0, conversion 10, phase two direct 0 vs Fenwick 1. Threshold reached after phase one; switching at next boundary costs 10+1 extra while remaining direct costs 0. This is not a frozen RAMP workload result, only a warning against a universal benefit or importing competitive guarantees. It remains a countercontrol even before estimator overhead. The public prior-art abstract (Lotker et al., published online 2012-05-22, https://doi.org/10.1137/100794018) assumes rental rates and setup costs, not this workload's arbitrary alternating service cost vectors; no guarantee imported.

The two-moment witness is decisive for mathematical information loss: f=(1,-4,3,0,...) versus zero has both total moments zero yet R(2)=1. A known delta can update both moments, but assignment requires the old coefficient or additional information. This does not establish the actual public API rejects historical calls.

Changed belief: exact representational equivalence is robust to arbitrary phase-boundary changes on the N16 frozen paths tested; economics is separate and a causal threshold may be late even when its estimator is exact. Next test: compare actual target meter and DP/explicit paths, verify all conversion and estimator costs are charged consistently, and inspect refusal paths and final state. No verdict yet.
