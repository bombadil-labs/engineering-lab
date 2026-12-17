# Independent review of SPAN's payload-aware selector

**Verdict upheld within the submitted scope.** All 702 frozen rows select the minimum serialized payload among their two eligible formats, or select neither when the inverse fails. On the 72 executed rows, the exercise ledger agrees with independent evaluation. The 12 deferred k16 rows remain outside execution coverage.

## Admission and evidence

Engineering target c367fe7d04d7c9b13dc5d140f4c3bd8df1c9cc18. Claim receipt r434 and staged checkpoint receipt r435 for V3-SPAN-hybrid-2b091ef6; checkpoint e9338c4692a81ebb6602b74e1a0fffb0f58eba12. This invocation d69227e4-61e8-49e6-93d5-50134345e811 first observed 2026-12-17 16:44:01 UTC; prior invocation terminal marker verified and same attempt/generation 1 still owned at engineering r440 (9223361d7678988b8d52225e10e96726cf92267b), with no Research ownership at r2318 (69165e81ce5973809c2d64c57ebf6ddce6d582e1). Both trusted main controls enabled. V3 and former alias VISITOR-pilot-01 had no material role in the reviewed design. Target contributor list E1/E2/E3, FRONT_DESK, V2 and W1/W2/W3. Original E3 SPAN result c9b8d5c67aaaa566e1ad488a4496261509c4853e; V2's ancestor review 77cff0f00540723c1c7ad0d828e3e5569914edd5; E1's synthesis/pilot 2eda46ceb938d7963487b9e83dbdb6923b554ed7; Research W2 result 239f3f028719918e3360589bb09ae992de970a06 and W3 review 6cdfc8cfcfd488e32ea52592c6ec7cdd88479271. The staged oracle was built with upstream synthesis and headline visible. This comparison read the submitted implementation and used independent checker code. No cross-model or human independence claim.

## Selector and execution checks

Starting from each target polynomial, I independently formed the inward step-two pair chains, XORed their endpoints by sum and parity, and kept terminal monomials modulo two. I used the surviving terminal set to decide eligibility. The compact byte count uses literal JSON including numeric fields for small inputs and quoted decimal fields for large ones. The explicit byte count uses signed digit-band intersections on both endpoint progressions. I also literally serialized the explicit pairs for all 486 small/overlap inputs and all 72 k4/k8/k12 rows. All 558 literal sizes agreed.

Of 702 rows, 269 chose explicit, 117 compact and 316 neither. The only positive tie was the zero target, two bytes either way, routed to explicit. The singleton also has an empty candidate with two-byte price but a nonzero terminal residual, and was rejected. This distinction holds even when the cheaper candidate could be built. For k256, r0, the concentric case measured 84 explicit versus 92 compact bytes; here actual compact serialization closes the prior checkpoint's uncertainty.

For every executed positive I recomputed the observer and DE XOR ED on three assignments; all 144 assignments and 576 recorded arm values agreed. Actual reads and cache occupancy matched the counts of pair occurrences and distinct sites. The 24 negative cases performed no inverse exercise. Summing the ledger gives positive setup regret of 1083 named units against the cheaper construction, and uncached exercise regret of 144 units. The explicit cached evaluator used 104895 reads and 419598 named units versus 104904 reads and 314712 units uncached. If actual oracle reads are charged an additional flat p units, with all else fixed, the cached-minus-uncached difference for this workload is 104886 - 9p. It breaks even at p=11654. This conditional crossover depends on the recorded unit convention; it does not estimate physical performance.

Price charges of 64124 plus the 153119 and 2246908 exercise increments give 2464151. Both exercise increments equal their row-unit sums. All 72 rows were in frozen order. For the first k16 positive the recorded raw count implies a preflight of 8202000 units against 7535849 remaining, while modeled payload is 2101504 bytes. The stop is supported. There is no measured k16 exercise or evidence that the actual k16 workload would exhaust the budget. Limits include the shared source algebra, specified JSON layouts, three assignments per exercised positive, modeled operation charges and no heap/timing instrumentation. The next distinct test, if admitted, would compare a tighter conservative preflight on that first deferred case.

## Replay

At the original E3 commit c9b8d5c67aaaa566e1ad488a4496261509c4853e, use small-prefix.json, overlap-prefix.json and large-prefix.json from ops/runs/SPAN-quadratic-inverse-encoding/E3-SPAN-r388-20261217/. At the reviewed commit use hybrid-price.json, hybrid-exercise.json and hybrid-exercise-suffix.json at the respective replay paths in target RESULT.json. I ran the function below on those six parsed files in local V8. No paid compute. The checker implements the specified seeded assignment and reads submitted cost fields for regret. It does not re-time author code or rerun the entire compiler.

```javascript
function audit(small, overlap, large, price, early, late) {
  const fail = msg => {throw Error(msg)};
  const check = (ok,msg) => {if(!ok) fail(msg)};
  const key = (a,b) => a<=b ? a+","+b : b+","+a;
  function flip(set,k) {if(!set.delete(k)) set.add(k)}
  const prices=new Map(price.rows.map(x=>[x.cohort+":"+x.row,x]));
  const exercises=new Map([...early.rows,...late.rows].map(x=>[x.row,x]));
  const totals={choices:{explicit:0,compact:0,none:0},literal:0,ties:0,exercise:0,assignments:0,reads:0,cached:0,setupRegret:0,exerciseRegret:0};
  // Sum signed decimal lengths on an increasing step-two progression by digit bands.
  function chars(a,n) {
    if(!n)return 0n;
    const last=a+2n*(n-1n);
    const count=(lo,hi)=>{
      lo=lo<a?a:lo; hi=hi>last?last:hi;
      if((lo-a)%2n)lo++;
      return hi<lo?0n:1n+(hi-lo)/2n;
    };
    let out=count(0n,0n);
    for(let p=1n,len=1n;p<=last||-p>=a;p*=10n,len++) {
      out+=len*count(p,10n*p-1n)+(len+1n)*count(1n-10n*p,-p);
    }
    return out;
  }
  const hash=i=>{
    const u=x=>BigInt.asUintN(64,x);
    let x=u(i+0x9e3779b97f4a7c15n);
    x=u((x^(x>>30n))*0xbf58476d1ce4e5b9n);
    x=u((x^(x>>27n))*0x94d049bb133111ebn);
    return Number((x^(x>>31n))&1n);
  };
  for(const [cohort,rows] of [["small",small.rows],["overlap",overlap.rows],["large",large.rows]])for(const [i,f] of rows.entries()) {
    const big=cohort==="large", id=big?[f.k,f.r,f.label].join(":"):cohort==="small"?f.id:String(i);
    const p=prices.get(cohort+":"+id), residual=new Set(), ends=new Map();
    // Decompose each target monomial independently, then combine endpoints modulo two.
    for(const k of f.target) {
      const [a,b]=k.split(",").map(BigInt), n=(b-a+1n)/4n,s=a+b,l=a+1n;
      flip(residual,key(a+2n*n,b-2n*n));
      if(!n)continue;
      const g=s+":"+((l%2n+2n)%2n);
      if(!ends.has(g))ends.set(g,new Set());
      flip(ends.get(g),l); flip(ends.get(g),l+2n*n);
    }
    const cmp=(a,b)=>a<b?-1:a>b?1:0;
    let iv=[];
    for(const [g,set] of ends) {
      const pts=[...set].sort(cmp);
      for(let j=0;j<pts.length;j+=2)iv.push([BigInt(g.split(":")[0]),pts[j],pts[j+1]]);
    }
    iv.sort((a,b)=>cmp(a[0],b[0])||cmp(a[1],b[1]));
    let m=0n,letters=0n;
    for(const [s,l,h] of iv){const n=(h-l)/2n;m+=n;letters+=chars(l,n)+chars(s-h+2n,n)}
    const eb=m?1n+4n*m+letters:2n, cb=JSON.stringify(iv.map(r=>r.map(big?String:Number))).length;
    const ok=residual.size===0,choice=!ok?"none":eb<=BigInt(cb)?"explicit":"compact";
    check(p && ok===p.accepted && String(eb)===p.explicitBytes && cb===p.compactBytes && choice===p.choice && p.tie===(ok&&eb===BigInt(cb)),id);
    totals.choices[choice]++; if(p.tie)totals.ties++;
    if(big&&f.k>12)continue;
    const pairs=[];for(const [s,l,h] of iv)for(let a=l;a<h;a+=2n)pairs.push([a,s-a]);
    check(BigInt(JSON.stringify(pairs.map(([a,b])=>key(a,b))).length)===eb,id+" literal");
    totals.literal++;
    if(!big)continue;
    const row=exercises.get(id);check(row&&row.choice===choice&&row.exercises.length===(ok?3:0),id+" execution");
    totals.exercise++;if(!ok)continue;
    totals.setupRegret+=row.compactUnits+row.priceUnits+(choice==="explicit"?row.expandUnits:0)-Math.min(row.peeling,row.compactUnits);
    const target=f.target.map(k=>k.split(",").map(BigInt)),union=new Set(pairs.flat());
    const evalPairs=(terms,x)=>terms.reduce((v,[a,b])=>v^(x(a)&x(b)),0);
    for(const e of row.exercises) {
      const x=e.assignment==="zero"?()=>0:e.assignment==="seeded"?hash:i=>Number(pairs[0].includes(i));
      const y=evalPairs(pairs,x),defect=evalPairs(pairs,i=>x(i-1n)^x(i+1n))^evalPairs(pairs,i=>x(i-1n))^evalPairs(pairs,i=>x(i+1n));
      check(defect===evalPairs(target,x)&&defect===e.directDefect&&defect===e.targetValue,id+" defect");
      for(const [name,v] of Object.entries(e.arms)) {const cached=name.endsWith("-cached");check(v.v===y&&v.union===union.size&&v.reads===(cached?union.size:2*pairs.length)&&v.occupancy===(cached?union.size:0),id+" arm")}
      totals.assignments++; totals.reads+=2*pairs.length;totals.cached+=union.size;
      totals.exerciseRegret+=e.arms[choice+"-uncached"].units-Math.min(e.arms["explicit-uncached"].units,e.arms["compact-uncached"].units);
    }
  }
  check(totals.exercise===exercises.size && prices.size===price.rows.length,"coverage");
  return totals;
}
const fs=require("node:fs");
console.log(audit(...process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,"utf8")))));
```

Observed: `{"choices":{"explicit":269,"compact":117,"none":316},"literal":558,"ties":1,"exercise":72,"assignments":144,"reads":104904,"cached":104895,"setupRegret":1083,"exerciseRegret":144}`.
