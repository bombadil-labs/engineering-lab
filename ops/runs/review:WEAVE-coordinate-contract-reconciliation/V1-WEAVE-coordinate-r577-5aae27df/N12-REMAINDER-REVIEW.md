# WEAVE independent remaining n12 cohort audit

Exact target fbb2343d615aea136572965eb4e59f125c0a086d; original attempt V1-WEAVE-coordinate-r577-5aae27df generation 1. Invocation marker 903d7401-9e72-4ab7-a828-48164f628c39; first supplied clock 2026-12-19T13:15:21Z; physical invocation unverified. Prior terminal result matched prior marker at 12:20:31Z. Registration enabled via peek after get 404. Trusted main Engineering a2b000f52de7c677c6c9720e6feb4eef4190f3e3, Research d84cdaa259875a4c544773515a877c628dc897f5 both enabled. Research canonical 5a57656d2de6a2acc69ff526c99e719feeac6f53 r2362 no outstanding review; Engineering 2615e593bdc5979700c77f6951dc7fca07f08979 r591 current ownership. Actor allowed; exact accepted claim r578 and prior checkpoint r589 verified, prior RECIPWIDTH and REED receipts accepted. Original claim's provenance basis reread; E2/E3/V2/V3/W1/W2/W3/CURATOR contributors, no known V1 or legacy alias material contribution. Previous reconstruction accepted before opening author evidence; current comparison is not blind. No new claim or paid computation.

Direct independent packed-bit edge sign evaluation (not author compiler), full candidate and absolute support transport, wrong untransported convention, all seven row metrics, stored sample XOR, exact energy, membership and reverse absolute shell equality. Preflight cap 100000 candidate visits. Source convention and blob pins verified; historical whole-row stops preserved, not filled. Actual JS function executed. Prior 299 rows + these 53 remaining = 352/352; original masks 51951/51951; prior 13 plus 48 samples = 61/61. No unexplained discrepancies. Wrong binding preserves geometric and shell counts in this cohort yet changes initial energy on 12 rows and stored sample energy on 15 samples. Changed belief: even membership, reverse count and return can agree under wrong binding; physical energies discriminate these cases. Original revision-required verdict remains historical evidence. No full compiler rank/inverse or reverse draw, metered cost, mixing, higher-order extrapolation or 182 unexecuted rows certified. Next: scoped final verdict and evidence debt check, no additional original population.

Source paths under ops/runs/WEAVE-energy-shell-rank/E2-WEAVE-shell-r494-20261218/; tuple [stem,source commit,ledger commit,source blob,ledger blob]:
```json
[
  [
    "path-n12",
    "99f9d8c1e20ba6331fcd1b289f05b4dab593ede4",
    "84a94113020d94054f16e39ba66cd0506546dd65",
    "d5ef01f3f4ee7d342fd2c2145a5d1f0e92afc75f",
    "f4e1bce335ebbfb9784f933a09a368544b305952"
  ],
  [
    "path-n12-sparse-powers",
    "c3c680409cf6698ecc63659dca38f245ceb1c883",
    "1c7d50ed49745b9ee4c5eb4cf47fd26537e8c463",
    "df9ec76838bae57d383039fa5b7084b6d16e42ad",
    "12998b445056b429afb59d12edf7ac5884b44be1"
  ]
]
```

Actual results:
```json
{
  "summaries": [
    {
      "stem": "path-n12",
      "rows": 33,
      "masks": 21080,
      "support": 4498,
      "samples": 0,
      "reverseMasks": 0,
      "wrongInitial": 5,
      "wrongK": 0,
      "wrongZ": 0,
      "wrongGeo": 0,
      "wrongCandidate": 2985,
      "wrongSampleEnergy": 0,
      "wrongSampleMember": 0,
      "wrongReverseCount": 0,
      "wrongReturn": 0,
      "stop": {
        "cursor": {
          "regime": "mixed",
          "D": 4095,
          "x": 2730
        },
        "error": "Error: whole-row preflight: need 3286982 remaining 2996110"
      }
    },
    {
      "stem": "path-n12-sparse-powers",
      "rows": 20,
      "masks": 588,
      "support": 324,
      "samples": 48,
      "reverseMasks": 1748,
      "wrongInitial": 7,
      "wrongK": 0,
      "wrongZ": 0,
      "wrongGeo": 0,
      "wrongCandidate": 213,
      "wrongSampleEnergy": 15,
      "wrongSampleMember": 0,
      "wrongReverseCount": 0,
      "wrongReturn": 0,
      "stop": {
        "cursor": {
          "regime": "powers",
          "D": 4095,
          "x": 0
        },
        "error": "Error: whole-row preflight: need 8590441 remaining 1819862"
      }
    }
  ],
  "witnesses": [
    {
      "stem": "path-n12-sparse-powers",
      "idx": 7,
      "arm": "B",
      "rank": 0,
      "x": 3639,
      "y": 503,
      "D": 4032,
      "a": 503,
      "b": 3639,
      "correctEnergy": -4,
      "wrongEnergy": -8,
      "correctCount": 10,
      "wrongCount": 10,
      "wrongMember": true
    },
    {
      "stem": "path-n12-sparse-powers",
      "idx": 7,
      "arm": "B",
      "rank": 9,
      "x": 3639,
      "y": 503,
      "D": 4032,
      "a": 2743,
      "b": 1399,
      "correctEnergy": -4,
      "wrongEnergy": -8,
      "correctCount": 10,
      "wrongCount": 10,
      "wrongMember": true
    },
    {
      "stem": "path-n12-sparse-powers",
      "idx": 7,
      "arm": "B",
      "rank": 5,
      "x": 3639,
      "y": 503,
      "D": 4032,
      "a": 2167,
      "b": 1975,
      "correctEnergy": -4,
      "wrongEnergy": -8,
      "correctCount": 10,
      "wrongCount": 10,
      "wrongMember": true
    }
  ],
  "visits": 70248,
  "edgeTerms": 776061,
  "planned": 70248,
  "unexplained": 0
}
```

Executed function:
```js
function audit(inputs){
 const n=12,rev=a=>{let z=0;for(let i=0;i<n;i++)z=(z<<1)|((a>>i)&1);return z},pop=a=>a.toString(2).replace(/0/g,"").length,assert=(v,m)=>{if(!v)throw Error(m)};
 let visits=0,edgeTerms=0;const cap=100000,planned=inputs.reduce((s,{ledger})=>s+ledger.rows.reduce((t,r)=>t+3*2**pop(r.D)*(1+(r.B?.samples?.length??0)+(r.C?.samples?.length??0)),0),0);assert(planned<=cap,"cap preflight");const summaries=[],witnesses=[];
 for(const {stem,ledger} of inputs){
  const stop=ledger.failure;assert(stop&&stop.error.includes("whole-row preflight")&&!ledger.rows.some(r=>Object.entries(stop.cursor).every(([k,v])=>r[k]===v)),stem+" historical stop");
  const summary={stem,rows:0,masks:0,support:0,samples:0,reverseMasks:0,wrongInitial:0,wrongK:0,wrongZ:0,wrongGeo:0,wrongCandidate:0,wrongSampleEnergy:0,wrongSampleMember:0,wrongReverseCount:0,wrongReturn:0,stop};summaries.push(summary);
  for(const [idx,r] of ledger.rows.entries()){
   const ctx=stem+":"+idx;assert((r.n??n)===n&&[r.x,r.y,r.D].every(x=>Number.isInteger(x)&&x>=0&&x<4096)&&(r.x^r.y)===r.D&&r.E.every(([i,j,w])=>[i,j,w].every(Number.isSafeInteger)&&i>=0&&i<n&&j>=0&&j<n&&i!==j),ctx+" metadata");
   function scan(x,y,lsb){
    const bit=(v,i)=>(v>>(lsb?i:n-1-i))&1,D=x^y;
    const edges=r.E.filter(([i,j])=>bit(D,i)&&bit(D,j)),H=(a,b)=>{edgeTerms+=r.E.length;return r.E.reduce((s,[i,j,w])=>s+w*(2-2*(bit(a,i)^bit(a,j))-2*(bit(b,i)^bit(b,j))),0)};
    const initial=H(x,y),K=edges.reduce((s,[i,j,w])=>s+w*(1-2*(bit(x,i)^bit(x,j))),0),table=new Map(),support=new Set();let geo=0,proper=0,targetProtected=0;
    const last=Array.from({length:n},(_,i)=>i).filter(i=>bit(D,i)).at(-1);
    for(let m=D;;m=(m-1)&D){assert(++visits<=cap,"cap");const a=x^m,b=y^m,h=H(a,b);table.set(a,h);if(h===initial){support.add(a);geo+=Number(edges.every(([i,j])=>bit(m,i)===bit(m,j)));proper+=Number(m!==0&&m!==D);targetProtected+=Number(pop(D)>1&&bit(m,0)&&!bit(m,last));}if(!m)break}
    return {initial,K,N:table.size,Z:support.size,geo,proper,targetProtected,unordered:D?support.size/2:1,table,support};
   }
   function equivalent(a,b){return a.initial===b.initial&&["K","N","Z","geo","proper","targetProtected","unordered"].every(k=>a[k]===b[k])&&[...a.table].every(([v,h])=>b.table.get(rev(v))===h)&&[...a.support].every(v=>b.support.has(rev(v)))}
   const a=scan(r.x,r.y,false),b=scan(rev(r.x),rev(r.y),true),w=scan(r.x,r.y,true);
   assert(equivalent(a,b),ctx+" transport");for(const [k,v] of Object.entries({K:r.K,N:r.N,Z:r.Z,...r.metrics}))assert(a[k]===v,ctx+" ledger "+k);
   summary.rows++;summary.masks+=a.N;summary.support+=a.Z;for(const [k,j] of [["initial","wrongInitial"],["K","wrongK"],["Z","wrongZ"],["geo","wrongGeo"]])summary[j]+=Number(a[k]!==w[k]);summary.wrongCandidate+=[...a.table].filter(([v,h])=>w.table.get(v)!==h).length;
   for(const arm of ["B","C"])for(const s of r[arm]?.samples??[]){
    const aa=scan(s.a,s.b,false),bb=scan(rev(s.a),rev(s.b),true),ww=scan(s.a,s.b,true);
    assert((s.a^s.b)===r.D&&equivalent(aa,bb)&&a.support.has(s.a)&&aa.initial===a.initial&&aa.initial===s.fullEnergy&&aa.Z===s.reverseCount&&aa.Z===a.Z&&aa.support.has(r.x)&&[...aa.support].every(v=>a.support.has(v)),ctx+" sample "+arm+":"+s.r);
    summary.samples++;summary.reverseMasks+=aa.N;summary.wrongSampleEnergy+=Number(ww.initial!==aa.initial);summary.wrongSampleMember+=Number(!w.support.has(s.a));summary.wrongReverseCount+=Number(ww.Z!==aa.Z);summary.wrongReturn+=Number(!ww.support.has(r.x));
    if(ww.initial!==aa.initial&&witnesses.length<3)witnesses.push({stem,idx,arm,rank:s.r,x:r.x,y:r.y,D:r.D,a:s.a,b:s.b,correctEnergy:aa.initial,wrongEnergy:ww.initial,correctCount:aa.Z,wrongCount:ww.Z,wrongMember:w.support.has(s.a)});
   }
  }
 }
 assert(visits===planned,"visits accounting");return {summaries,witnesses,visits,edgeTerms,planned,unexplained:0};
}
```
