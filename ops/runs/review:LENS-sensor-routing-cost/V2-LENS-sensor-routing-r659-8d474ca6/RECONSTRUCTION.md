# LENS independent reconstruction — V2

Target: `72fe5d3988d53ca9d5e4f03bf4e428f645fcfa4a`; frozen proposal `7e9f80488bc2226c88f09b62f94bc4027d019af1`; input twins from `4580f74c2db4a830538eafd93ae7acf6caea122b:programs/oscillator/SENSORS.md`. Dispatch `89f8a9e0edbc3816fa8b693a08602e5dcc2e6563`. Admission r660, generation 1. Invocation marker `8d474ca6-a747-4aef-aadd-8b9b3cc762af`, first clock 2026-12-20T19:33:39Z. Physical invocation identity and actual reasoning effort remain unknown. No paid compute.

## Scope and independence

Exact proposal names E2, E3, director, Neon-4; prior V2 PROTEUS continuous timing-box certificate is a different operation/claim, not adopted here. Prior aliases and history retained. Headline exposure occurred during provenance screening, so this is not a blind reconstruction. Author LENS report, code and RESULT have not been opened in this wake. Baseline mathematical proof is not re-reviewed. This independently implements the frozen representation/route contract, not the author's implementation.

## Reconstruction and falsifiers

For each destination and named sensor compute the set of possible matching destinations: directly from literal readings (A), or from the explicitly named sparse non-singleton classes with singleton complements (B). A set of checked sensor labels distinguishes i in remaining S exactly when the intersection with S is {i}. Exhaust subsets, minimizing number of labels plus previous optimum on S\\{i}; dp[0]=0. The two representations are tested separately on every subset. This tests exact named routing on both 12-output twins. Graph replay independently tests that no passing reassignment cycle remains. An unchanged anonymous signature after sensor relabeling and a passing cycle under the old named plan refute anonymous routing without a label map. Transporting labels should restore the certificate. Structural validity alone must not imply source fidelity: delete a member from a class of size >=3 and compare to the literal source.

## Observed exact results

```json
{
  "results": {
    "left": {
      "denseSparseMaskEquality": true,
      "densePairBuiltMaskEquality": true,
      "allSubsetOptimaEqual": true,
      "subsetCount": 4096,
      "costA": 12,
      "costB": 12,
      "planMasks": [
        3,
        2,
        8,
        4,
        2,
        1,
        1,
        1,
        2,
        1,
        2,
        0
      ],
      "planEqual": true,
      "densePlanAcyclic": true,
      "sparsePlanAcyclic": true,
      "permutationWitness": {
        "newToOld": [
          0,
          1,
          3,
          2
        ],
        "anonymousSignatureUnchanged": true,
        "untransportedPassingCycle": [
          1,
          2,
          8,
          6,
          3,
          1
        ],
        "transportedAcyclic": true,
        "transportedCost": 12
      },
      "controls": {
        "duplicateClassRejected": true,
        "overlapRejected": true,
        "unknownSensorRejected": true,
        "missingMemberStructurallyValid": true,
        "missingMemberSourceRejected": true
      },
      "build": {
        "directTableReads": 48,
        "pairComparisons": 264,
        "pairReadsWithoutReuse": 528,
        "sourceEqualityChecks": 264
      }
    },
    "right": {
      "denseSparseMaskEquality": true,
      "densePairBuiltMaskEquality": true,
      "allSubsetOptimaEqual": true,
      "subsetCount": 4096,
      "costA": 11,
      "costB": 11,
      "planMasks": [
        4,
        2,
        8,
        1,
        2,
        4,
        1,
        1,
        1,
        2,
        2,
        0
      ],
      "planEqual": true,
      "densePlanAcyclic": true,
      "sparsePlanAcyclic": true,
      "permutationWitness": {
        "newToOld": [
          0,
          1,
          3,
          2
        ],
        "anonymousSignatureUnchanged": true,
        "untransportedPassingCycle": [
          0,
          1,
          2,
          0
        ],
        "transportedAcyclic": true,
        "transportedCost": 11
      },
      "controls": {
        "duplicateClassRejected": true,
        "overlapRejected": true,
        "unknownSensorRejected": true,
        "missingMemberStructurallyValid": true,
        "missingMemberSourceRejected": true
      },
      "build": {
        "directTableReads": 48,
        "pairComparisons": 264,
        "pairReadsWithoutReuse": 528,
        "sourceEqualityChecks": 264
      }
    }
  },
  "tally": {
    "maskTests": 311248,
    "dpCandidates": 98304,
    "sourceEqualityChecks": 528
  }
}
```

Each twin gives 4096 A/B subset comparisons, including empty set; 8192 total. Both direct-scan and labeled-pair sparse builds agree with dense equality masks. Source-fidelity validation is an external comparison, not free. The pair-read count is the uncached two-read-per-pair protocol, not a hardware timing or mandatory acquisition lower bound. No larger copy, full cold/repeated workload, payload bytes, author accounting, physical acquisition or wall-time verification yet. Counts in the replay tally are specified code-level events, not a complete cost model. Next: compare exact target artifact, rejection controls, cost ledger, resource stop, and distinguish the equality-partition certificate from actual physical sensing. No final verdict.

## Replay

Node-compatible standalone JavaScript; no dependencies. The code below was executed in this wake using the available JS evaluator. It prints results; any decisive failure throws.

```js
function reconstruct(){
 const fixtures={left:"2002 3020 0034 4200 0403 0340 4112 2121 1135 3211 1513 1351",right:"2300 3020 4004 0230 0402 0043 2131 3311 4115 1221 1152 1513"};
 const n=12,m=4,all=(1<<n)-1, bit=i=>1<<i, pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const tally={maskTests:0,dpCandidates:0,sourceEqualityChecks:0};
 function sparse(T){return Array.from({length:m},(_,s)=>{let a={};for(let i=0;i<n;i++)(a[T[i][s]]??=[]).push(i);return {sensor:s,classes:Object.values(a).filter(c=>c.length>1)}})}
 function pairSparse(T){return Array.from({length:m},(_,s)=>{let g=Array.from({length:n},(_,i)=>[i]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(T[i][s]===T[j][s]){g[i].push(j);g[j].push(i)}return {sensor:s,classes:g.map(a=>a.sort((x,y)=>x-y)).filter((a,i)=>a.length>1&&a[0]===i)}})}
 function expand(B){let out=Array.from({length:n},(_,i)=>Array(m).fill(bit(i))),seenS=new Set();if(B.length!==m)throw Error("sensor count");for(const {sensor:s,classes} of B){if(!Number.isInteger(s)||s<0||s>=m||seenS.has(s))throw Error("sensor identity");seenS.add(s);let used=0;for(const c of classes){let mask=0;if(c.length<2)throw Error("short class");for(const i of c){if(!Number.isInteger(i)||i<0||i>=n||(mask&bit(i)))throw Error("bad member");mask|=bit(i)}if(mask&used)throw Error("overlap");used|=mask;for(const i of c)out[i][s]=mask}}return out}
 function dense(T){return T.map((a,i)=>Array.from({length:m},(_,s)=>T.reduce((z,b,j)=>a[s]===b[s]?z|bit(j):z,0)))}
 function sourceMatches(T,B){const D=expand(B);let ok=true;for(let s=0;s<m;s++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tally.sourceEqualityChecks++;if(Boolean(D[i][s]&bit(j))!==(T[i][s]===T[j][s]))ok=false}return ok}
 const subsets=Array.from({length:1<<m},(_,i)=>i).sort((a,b)=>pop(a)-pop(b)||a-b);
 function opt(E){let match=E.map(row=>subsets.map(k=>row.reduce((z,v,s)=>k&bit(s)?z&v:z,all)));let dp=Array(1<<n).fill(Infinity),pick=[];dp[0]=0;
 for(let S=1;S<=all;S++){for(let i=0;i<n;i++)if(S&bit(i)){tally.dpCandidates++;for(let q=0;q<subsets.length;q++){tally.maskTests++;if((match[i][q]&S)!==bit(i))continue;let k=subsets[q],cost=pop(k)+dp[S^bit(i)];if(cost<dp[S]){dp[S]=cost;pick[S]=[i,k]}break}}}
 let plan=Array(n).fill(0),S=all;while(S){let [i,k]=pick[S];plan[i]=k;S^=bit(i)}return {cost:dp[all],plan,dp}}
 function graph(T,plan){return T.map((a,i)=>T.flatMap((b,j)=>i!==j&&Array.from({length:m},(_,s)=>s).every(s=>!(plan[i]&bit(s))||a[s]===b[s])?[j]:[]))}
 function cycle(G){let stack=[],on=new Set(),seen=new Set();function dfs(i){if(on.has(i))return stack.slice(stack.indexOf(i)).concat(i);if(seen.has(i))return null;seen.add(i);on.add(i);stack.push(i);for(let j of G[i]){let c=dfs(j);if(c)return c}stack.pop();on.delete(i);return null}for(let i=0;i<n;i++){let c=dfs(i);if(c)return c}return null}
 function signature(T){let out=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){out.push([...Array(m).keys()].filter(s=>T[i][s]===T[j][s]).length);for(let k=j+1;k<n;k++)out.push([...Array(m).keys()].filter(s=>T[i][s]===T[j][s]&&T[i][s]===T[k][s]).length)}return JSON.stringify(out)}
 function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
 function permute(a){if(a.length===0)return [[]];return a.flatMap((v,i)=>permute(a.filter((_,j)=>i!==j)).map(p=>[v,...p]))}
 function reject(fn){try{fn();return false}catch{return true}}
 const results={};for(let [name,raw] of Object.entries(fixtures)){let T=raw.split(" "),B=sparse(T),C=pairSparse(T),A=dense(T),D=expand(B),P=expand(C);let a=opt(A),b=opt(D);let witness=null;
 for(let p of permute([0,1,2,3])){let U=T.map(row=>p.map(s=>row[s]).join(""));let g=cycle(graph(U,a.plan));if(g){let transported=a.plan.map(k=>p.reduce((z,old,s)=>z|(k&bit(old)?bit(s):0),0));witness={newToOld:p,anonymousSignatureUnchanged:signature(T)===signature(U),untransportedPassingCycle:g,transportedAcyclic:cycle(graph(U,transported))===null,transportedCost:transported.reduce((z,k)=>z+pop(k),0)};break}}
 let clone=x=>JSON.parse(JSON.stringify(x)),first=B.findIndex(x=>x.classes.some(c=>c.length>=3)),idx=B[first].classes.findIndex(c=>c.length>=3);
 let missing=clone(B);missing[first].classes[idx].pop();let duplicate=clone(B);duplicate[first].classes.push([...duplicate[first].classes[idx]]);let overlap=clone(B);let c0=overlap[first].classes[idx];let other=overlap[first].classes.findIndex((c,i)=>i!==idx);if(other<0)throw Error("no other class");overlap[first].classes[other].push(c0[0]);let unknown=clone(B);unknown[0].sensor=m;
 let missingStructurallyValid=!reject(()=>expand(missing));let missingSourceRejected=!sourceMatches(T,missing);
 results[name]={denseSparseMaskEquality:same(A,D),densePairBuiltMaskEquality:same(A,P),allSubsetOptimaEqual:same(a.dp,b.dp),subsetCount:a.dp.length,costA:a.cost,costB:b.cost,planMasks:a.plan,planEqual:same(a.plan,b.plan),densePlanAcyclic:cycle(graph(T,a.plan))===null,sparsePlanAcyclic:cycle(graph(T,b.plan))===null,permutationWitness:witness,controls:{duplicateClassRejected:reject(()=>expand(duplicate)),overlapRejected:reject(()=>expand(overlap)),unknownSensorRejected:reject(()=>expand(unknown)),missingMemberStructurallyValid:missingStructurallyValid,missingMemberSourceRejected:missingSourceRejected},build:{directTableReads:n*m,pairComparisons:m*n*(n-1)/2,pairReadsWithoutReuse:m*n*(n-1),sourceEqualityChecks:m*n*(n-1)/2}};
 if(!results[name].denseSparseMaskEquality||!results[name].densePairBuiltMaskEquality||!results[name].allSubsetOptimaEqual||!results[name].planEqual||!results[name].densePlanAcyclic||!results[name].sparsePlanAcyclic||!witness?.anonymousSignatureUnchanged||!witness?.transportedAcyclic||!Object.values(results[name].controls).every(Boolean))throw Error("decisive check failed: "+name);
 }
 return {results,tally};
}
console.log(JSON.stringify(reconstruct(),null,2));
```
