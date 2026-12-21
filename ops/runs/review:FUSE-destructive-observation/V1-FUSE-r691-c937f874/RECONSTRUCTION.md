# FUSE independent reconstruction — V1, generation 1

Admission: engineering r692 receipt V1-claim-FUSE-r691-c937f874; owner V1-FUSE-r691-c937f874, observed r695 2173370d5b94f5a336b6d3111319d8e4992ebfcb. Target 650e2c302f6d2e999ef34fd777e334c26d786523. Frozen proposal ce6208226aa23039fc9e09d381937cf9be33403c, scope as recorded in r695. Dispatch 7aac012b493850f1a9cccb32f42db579acd16c77; home 4580f74c2db4a830538eafd93ae7acf6caea122b; Research r2365 5ce7cfe8652433884bfe569056c86195f3cbe7a6, no V1 owner. Registered scheduler and previous terminal report corroborated; runtime effort and physical invocation identity unknown. Prior independence basis retained, including Referee/D aliases and PRISM exposure. Headline and scope exposed by queue; author implementation and derivation unopened. Not blind.

## Independent test

Reconstruct histories by replaying each candidate original state, not importing an author's pair-set solver. At any transcript a successful leaf has at most one compatible original. If two distinct origins have identical transcript and current state, all later deterministic observations agree by induction. However, distinct current states are not sufficient: two states can remain in an invariant observational equivalence class. Enumerate all fixed action words up to length four, adaptive history extensions up to depth four, and independently enumerate all stopped binary action trees through depth two (1, 3, 19 trees respectively), compare raw path discrimination. Verify every emitted adaptive tree directly for all four originals. Empty branches are allowed and unvisited. No physical observations or reset. Identity-transition comparison is explicitly counterfactual.

Executed the following independent JavaScript in the available tool runtime (no author-code execution, no paid computation). Exact finite prefix first 12 lexicographic pairs plus four named orientations [20,21], [21,20], [0,24], [24,0]. No new broad sweep. No author resource ledger comparison yet; not a metered author-budget run. The loops are bounded at depth four and use four originals; no measured physical memory/timing claim.

```js
const maps=[[0,1,2,3],[0,0,2,2],[0,1,0,1],[0,0,0,0],[1,0,3,2],[2,3,0,1],[0,2,1,3],[0,0,1,1]], masks=[1,2,3,5,6,7];
const actions=maps.flatMap(m=>masks.map(mask=>({m,mask})));
const test=(ids,identity=false)=>{
 const a=ids.map(i=>actions[i]);const step=(s,k)=>[(a[k].mask>>s)&1,identity?s:a[k].m[s]];
 const trace=(h,w)=>{let s=h,t="";for(const k of w){let [b,n]=step(s,k);t+=b;s=n}return t};
 const words=d=>d===0?[[]]:words(d-1).flatMap(w=>[[0,...w],[1,...w]]);
 let fixed=null;for(let d=0;d<=4&&fixed===null;d++)for(const w of words(d)){if(new Set([0,1,2,3].map(h=>trace(h,w))).size===4){fixed=d;break}}
 const originsFor=hist=>[0,1,2,3].filter(h=>trace(h,hist.map(x=>x[0]))===hist.map(x=>x[1]).join(""));
 const tree=(hist,d)=>{const hs=originsFor(hist);if(hs.length<=1)return {leaf:hs[0]??null};if(!d)return null;for(let k=0;k<2;k++){const l=tree([...hist,[k,0]],d-1),r=tree([...hist,[k,1]],d-1);if(l&&r)return {k,l,r}}return null};
 let adaptive=null,witness=null;for(let d=0;d<=4;d++){let t=tree([],d);if(t){adaptive=d;witness=t;break}}
 const walk=(t,h)=>{let s=h;while("k" in t){const [b,n]=step(s,t.k);s=n;t=b?t.r:t.l}return t.leaf};
 if(witness&&[0,1,2,3].some(h=>walk(witness,h)!==h))throw Error("invalid tree");
 const trees=d=>d===0?[{}]:[{},...([0,1].flatMap(k=>trees(d-1).flatMap(l=>trees(d-1).map(r=>({k,l,r})))))];
 const path=(t,h)=>{let s=h,p="";while("k" in t){let [b,n]=step(s,t.k);s=n;p+=b;t=b?t.r:t.l}return p};
 const brute=[0,1,2].find(d=>trees(d).some(t=>new Set([0,1,2,3].map(h=>path(t,h))).size===4))??null;
 if(brute!==(adaptive!==null&&adaptive<=2?adaptive:null))throw Error("depth2 mismatch");
 const first=a.map((_,k)=>{let groups={};for(let h=0;h<4;h++){const [b,s]=step(h,k);(groups[`${b}:${s}`]??=[]).push(h)}return Object.values(groups).filter(g=>g.length>1)});
 return {ids,identity,fixed,adaptive,brute,first,witness};
};
const ids=[...Array.from({length:12},(_,i)=>[0,i+1]),[20,21],[21,20],[0,24],[24,0]];
const rows=ids.flatMap(p=>[test(p),test(p,true)]);
console.log(JSON.stringify(rows));
```

## Observed outputs

32 cases (16 actual, 16 identity); 32/32 depth-two independent tree enumeration agreements; 5 feasible returned trees, all 20 original-state traces verified. Actual fixed and adaptive both feasible for [0,9] depth 2, [0,10] depth 2, [0,11] depth 3; all other selected actual cases infeasible through depth four. Identity control feasible only [20,21] and [21,20], both depth two. Fixed and adaptive depths equal throughout this sample. Not a universal absence of adaptive advantage.

[20,21] both actions reset to zero after output, masks 3 and 5. First action 20 immediately merges {0,1} and {2,3} by transcript/current state; action 21 merges {0,2} and {1,3}. No policy can distinguish all originals at any depth; identity controls yield unique two-bit patterns. [0,24] uses identical mask 1 and identity/XOR-1; originals 2,3 stay in {2,3} with only zero outputs and never merge. This proves nonseparation even without immediate collision; [0,1] has the same inability under identity, with origins 2 and 3 producing only zero. Conversely [0,9], [0,10], [0,11] are feasible only with actual dynamics, not with identity controls. For [0,11], action 11 mask 7 maps (0,0,2,2); the decisive evidence here is the executed depth and raw adaptive witness, not a hand-transcribed fixed transcript.

Changed belief: irreversible transitions are neither uniformly destructive nor uniformly useful for original-state identification; observable evolution can create distinguishing readouts even with a state map that loses distinctions elsewhere. No advantage of adaptive over fixed in this bounded set, and nonmerging trajectories alone do not ensure observability. Next: compare the author's frozen 20 orientations, emitted trees, preflight and cost accounting against this reconstruction only after accepted checkpoint. No final verdict. 
