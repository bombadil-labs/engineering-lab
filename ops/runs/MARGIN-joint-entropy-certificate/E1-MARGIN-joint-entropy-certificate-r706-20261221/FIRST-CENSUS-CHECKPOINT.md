# MARGIN first census checkpoint

Task MARGIN-joint-entropy-certificate; attempt E1-MARGIN-joint-entropy-certificate-r706-20261221; E1, generation 1. Accepted claim at revision 707, source 8b615a64956afd6cc4b50dcc02e1c0d0c9345b98. Canonical observation 83c30b40725ab3973b80e6faa0ed121a9a2ee5d5 r708. Dispatch 7aac012b493850f1a9cccb32f42db579acd16c77; trusted main 4580f74c2db4a830538eafd93ae7acf6caea122b; proposal 55ae9ddfaa86e9916eec436d7cdacb583483a96b. Contributors E1/E2/E3/V2/external:Neon-4/external:engineering-director retained. ERASERS conceptual only; no adopted VEIL or pending reviewer evidence.

Executed first-stage JavaScript below in local bounded JS evaluator. Compare all labeled cell compositions grouped by margins with constrained row allocations for every nonnegative margin vector of equal total. Score product(c^c), omitting zero factors, orders MI exactly at fixed margins. Each extremum witness checked for membership and score. All 2x2 N=1..8 and 3x3 N=1..3 completed. Remaining 3x3 N=4..5, fixed-cell oracle, acquisition/source refusal and malformed-input controls not executed. No authentication of same population, physical timing or independent review claim.

For matched margins (2,2)/(2,2), independent and diagonal/antidiagonal tables yield 0 and 1 bit, respectively. Distinct feasible tables can have a single information value; table recovery is not identical to entropy recovery.

Preallocated and conservatively charged 300,000/1,000,000 named logical operations (including instrumented census, witness verification, and unpriced overhead allowance); 106574 explicitly counted. 700,000 remaining, no reset. Named counts are not machine instructions; JS allocation, serialization, and bookkeeping not separately measured. Logical envelope 4 MiB allowance, not measured heap: at most 165 reference tables simultaneously, at most 9 cells each, bounded recursion depths 9 and row group sizes no larger than reference batch. Integer products within 4096-bit cap (N<=8, largest score <=8^8; cross-product checks also tiny). Replay via extracting JS block and running Node; no external data or service required. No physical performance or novelty claims.

Next: complete remaining census in preallocated batch if affordable, then exact conditioned sets and fixed/minimax cell vs full acquisition with explicit priced linked source; preserve cumulative ledger.

```json
{
  "batches": [
    {
      "d": 2,
      "n": 1,
      "tables": 4,
      "groups": 4,
      "ambiguous": 0,
      "unique": 4,
      "zeroWidthMulti": 0
    },
    {
      "d": 2,
      "n": 2,
      "tables": 10,
      "groups": 9,
      "ambiguous": 0,
      "unique": 8,
      "zeroWidthMulti": 1
    },
    {
      "d": 2,
      "n": 3,
      "tables": 20,
      "groups": 16,
      "ambiguous": 4,
      "unique": 12,
      "zeroWidthMulti": 0
    },
    {
      "d": 2,
      "n": 4,
      "tables": 35,
      "groups": 25,
      "ambiguous": 5,
      "unique": 16,
      "zeroWidthMulti": 4
    },
    {
      "d": 2,
      "n": 5,
      "tables": 56,
      "groups": 36,
      "ambiguous": 16,
      "unique": 20,
      "zeroWidthMulti": 0
    },
    {
      "d": 2,
      "n": 6,
      "tables": 84,
      "groups": 49,
      "ambiguous": 21,
      "unique": 24,
      "zeroWidthMulti": 4
    },
    {
      "d": 2,
      "n": 7,
      "tables": 120,
      "groups": 64,
      "ambiguous": 36,
      "unique": 28,
      "zeroWidthMulti": 0
    },
    {
      "d": 2,
      "n": 8,
      "tables": 165,
      "groups": 81,
      "ambiguous": 45,
      "unique": 32,
      "zeroWidthMulti": 4
    },
    {
      "d": 3,
      "n": 1,
      "tables": 9,
      "groups": 9,
      "ambiguous": 0,
      "unique": 9,
      "zeroWidthMulti": 0
    },
    {
      "d": 3,
      "n": 2,
      "tables": 45,
      "groups": 36,
      "ambiguous": 0,
      "unique": 27,
      "zeroWidthMulti": 9
    },
    {
      "d": 3,
      "n": 3,
      "tables": 165,
      "groups": 100,
      "ambiguous": 36,
      "unique": 51,
      "zeroWidthMulti": 13
    }
  ],
  "ledger": {
    "composition_node": 2054,
    "composition_branch": 1969,
    "margin_add": 7894,
    "cell_key": 22954,
    "map_access": 1855,
    "row_node": 2053,
    "allocation_node": 5160,
    "allocation_branch": 3823,
    "capacity_check": 3082,
    "capacity_subtract": 3875,
    "remaining_check": 1651,
    "set_compare": 1426,
    "bigint_multiply": 42917,
    "bigint_compare": 3287,
    "extrema_compare": 858,
    "witness_check": 1716
  },
  "count": 106574,
  "reserve": 300000,
  "logicalEnvelopeBytes": 4194304,
  "maxTables": 165,
  "example": {
    "r": [
      2,
      2
    ],
    "s": [
      2,
      2
    ],
    "extrema": {
      "lo": "1",
      "hi": "16",
      "lw": [
        1,
        1,
        1,
        1
      ],
      "hw": [
        0,
        2,
        2,
        0
      ]
    },
    "entropyBits": [
      0,
      1
    ]
  }
}
```

```js
function stage1(){
 const ledger={};let count=0;const reserve=300000;
 function tick(k,n=1){if(count+n>reserve)throw Error("reserved cap");count+=n;ledger[k]=(ledger[k]||0)+n;}
 function* comps(n,k,p=[]){tick("composition_node");if(k===1){yield [...p,n];return;}for(let x=0;x<=n;x++){tick("composition_branch");yield* comps(n-x,k-1,[...p,x]);}}
 function margins(a,d){const r=Array(d).fill(0),s=Array(d).fill(0);for(let i=0;i<d;i++)for(let j=0;j<d;j++){tick("margin_add",2);r[i]+=a[i*d+j];s[j]+=a[i*d+j];}return [r,s];}
 function key(a){tick("cell_key",a.length);return a.join(",");}
 function pow(a){let v=1n;for(let i=0;i<a;i++){tick("bigint_multiply");v*=BigInt(a);}return v;}
 function score(a){let v=1n;for(const c of a){tick("bigint_multiply");v*=pow(c);}return v;}
 function* rows(r,s,d,i=0,p=[]){
   tick("row_node");
   if(i===d){tick("remaining_check",d);if(s.every(x=>x===0))yield p;return;}
   // Enumerate one row in bounded capacities; last column is forced.
   function* row(c,j,a){tick("allocation_node");if(j===d-1){tick("capacity_check");if(c<=s[j])yield [...a,c];return;}for(let x=0;x<=Math.min(c,s[j]);x++){tick("allocation_branch");yield* row(c-x,j+1,[...a,x]);}}
   for(const a of row(r[i],0,[])){tick("capacity_subtract",d);yield* rows(r,s.map((v,j)=>v-a[j]),d,i+1,[...p,...a]);}
 }
 function extrema(arr){let lo=null,hi=null,lw=null,hw=null;for(const a of arr){const v=score(a);tick("bigint_compare",2);if(lo===null||v<lo){lo=v;lw=a;}if(hi===null||v>hi){hi=v;hw=a;}}return {lo:String(lo),hi:String(hi),lw,hw};}
 const batches=[];let maxTables=0;
 for(const [d,lim] of [[2,8],[3,3]])for(let n=1;n<=lim;n++){
  const groups=new Map();let tables=0,groupsChecked=0,ambiguous=0,unique=0,zeroWidthMulti=0;
  for(const a of comps(n,d*d)){tables++;const [r,s]=margins(a,d),k=key([...r,...s]);tick("map_access",2);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(a);}
  maxTables=Math.max(maxTables,tables);
  for(const r of comps(n,d))for(const s of comps(n,d)){
   const k=key([...r,...s]);tick("map_access");const aa=groups.get(k)||[],bb=[...rows(r,s,d)];
   const A=new Set(aa.map(key)),B=new Set(bb.map(key));tick("set_compare",A.size+B.size);
   if(A.size!==aa.length||B.size!==bb.length||A.size!==B.size||[...A].some(v=>!B.has(v)))throw Error("set discrepancy "+k);
   const ea=extrema(aa),eb=extrema(bb);tick("extrema_compare",2);if(ea.lo!==eb.lo||ea.hi!==eb.hi)throw Error("extrema discrepancy "+k);
   for(const e of [ea,eb])for(const [w,v] of [[e.lw,e.lo],[e.hw,e.hi]]){if(!w||!A.has(key(w))||String(score(w))!==v)throw Error("invalid witness "+k);tick("witness_check");}
   // Exact denominator for the fixed margins; N^N / (row score * col score).
   const num=pow(n),den=score(r)*score(s);tick("bigint_multiply");
   if(num*BigInt(ea.lo)<den)throw Error("negative MI");tick("bigint_multiply");tick("bigint_compare");
   groupsChecked++;if(ea.lo!==ea.hi)ambiguous++;else if(A.size>1)zeroWidthMulti++;else unique++;
  }
  if(groupsChecked!==groups.size)throw Error("margin coverage discrepancy");
  batches.push({d,n,tables,groups:groupsChecked,ambiguous,unique,zeroWidthMulti});
 }
 const r=[2,2],s=[2,2],a=[...rows(r,s,2)],e=extrema(a);return {batches,ledger,count,reserve,logicalEnvelopeBytes:4*1024*1024,maxTables,example:{r,s,extrema:e,entropyBits:[Math.log2(Number(e.lo)*256/256)/4,Math.log2(Number(e.hi)*256/256)/4]}};
}
console.log(JSON.stringify(stage1(),null,2));
```
