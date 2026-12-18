# RAMP · independent reconstruction checkpoint

V2, attempt V2-RAMP-r489-20261218, generation 1. Invocation marker dc0fcf5a-afab-44c3-9b95-48804ddf76d2. Accepted admission r490, canonical a69800dd07d3ddd8475ca75fdcb014aab92b23ac; original claim 9df6433fc91c8adaf11743455b4c4b4d12f77bf5. Exact frozen proposal 257e20099dc16aac7808864d378c0a29bc625009; exact review target 7a922d1da033c9d1d6e1675ecd6a6fc48118b332. Contributor lineage checked against source method/catalog and proposal in claim. Source method and prescribed identities/witness visible; did not open submitted RAMP REPORT, RESULT or implementation before this checkpoint. Not a blind review of the inherited mathematics; independent finite implementation and reconstruction from the frozen contract.

## Reconstruction

For x>=0, let k=min(N,floor(x)), A(k)=sum_{n<=k} f(n), B(k)=sum_{n<=k} f(n)/n. Then R(x)=x B(k)-A(k); equality at a knot contributes zero, so including the boundary is safe. Point increments change A and B by d and d/n; a paired Fenwick tree implements prefix sums. With D=lcm(1..N), 2D R(q/2)=q sum_{n<=floor(q/2)} f(n)D/n -2D A(k). Integer scaling is exact only with a known denominator divisible by every n; not a constant-bit operation model. For unit integer-grid observations r_j=R(j), a ramp with knot m has centered second difference at j equal to 1/m if j=m and zero otherwise, so f(j)=j(r_{j+1}-2r_j+r_{j-1}). Requires r_0 and r_{N+1}, exact unit-spaced samples and known integer knots/range; no coefficient sidecar in the inverse. Off-grid impulses and arbitrary smoothing are not covered.

Once all inserted knots lie at or below x, only two moments are needed. For witness f=(1,-4,3) at 1,2,3, A=0 and B=1-2+1=0. Hence R(x)=0 for every x>=3, but R(2)=1, contradicting general history recovery from two moments. This is an analytic obstruction, not only a sampled observation. A later append can make an earlier query invalid; guard current maximum inserted knot (including zero inserts), unsupported retroactive edits, domain and denominator explicitly. For arbitrary point increments with known index, moments could still update for future-only queries, but the frozen monotone-append consumer explicitly rejects other edits; distinguish chosen interface from mathematical impossibility. No information-loss claim for full knot data.

## Executed bounded checks

Independent JavaScript BigInt reduced-rational direct oracle versus scaled paired Fenwick index, no author code. Frozen N=16 and 64 append, static and edit phases; two snapshots each reconstructed from knot outputs only and compared to independent coefficient state after reconstruction. Future append scalar moments compared separately. Historical null-witness checked on half-grid. All counters below are successful comparison counts, not target operation budgets. Reviewer deliberately deferred N=256, target resource/accounting instrumentation, sparse/static cold-build and rejection API audit; no claim of target implementation correctness, performance, or resource compliance at this checkpoint. Local exact arithmetic only; no paid compute. Small bounded arrays and integer scales; no physical timing or production-operation counts claimed. The code is the reproducible check, run as plain JavaScript with BigInt.

```json
{
  "out": [
    {
      "N": 16,
      "checks": {
        "append": 32,
        "static": 35,
        "edit": 64,
        "inverse": 32,
        "moments": 32
      },
      "scaleBits": 20
    },
    {
      "N": 64,
      "checks": {
        "append": 128,
        "static": 131,
        "edit": 256,
        "inverse": 128,
        "moments": 128
      },
      "scaleBits": 90
    }
  ],
  "tailChecks": 27,
  "historicalR2": "1",
  "tail": "0",
  "testScope": "Exact half-grid frozen workloads N=16,64; not N=256; no resource-cost parity audit; no author-code replay."
}
```

```js
const run = function(){
  // Independent scaled integer index checked against reduced rational direct replay.
  const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b!==0n){let t=a%b;a=b;b=t;}return a;};
  const reduce=(a,b)=>{const g=gcd(a,b);return [a/g,b/g];};
  const add=(a,b)=>reduce(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
  const eq=(a,b)=>a[0]*b[1]===a[1]*b[0];
  const direct=(f,q)=>{let s=[0n,1n];for(let n=1;n<f.length;n++){if(q>2*n)s=add(s,reduce(f[n]*BigInt(q-2*n),BigInt(2*n)));}return s;};
  function scenario(N){
    let D=1n;for(let n=1;n<=N;n++)D=D/gcd(D,BigInt(n))*BigInt(n);
    let f=Array(N+1).fill(0n),A=f.slice(),B=f.slice();
    function edit(n,d){f[n]+=d;for(let i=n;i<=N;i+=i&-i){A[i]+=d;B[i]+=d*(D/BigInt(n));}}
    function query(q){let a=0n,b=0n;for(let i=Math.min(N,Math.floor(q/2));i>0;i-=i&-i){a+=A[i];b+=B[i];}return [BigInt(q)*b-2n*D*a,2n*D];}
    let checks={append:0,static:0,edit:0,inverse:0,moments:0},bits=D.toString(2).length;
    function check(q,phase){let got=query(q),want=direct(f,q);if(!eq(got,want))throw Error("query "+N+" "+q+" "+phase);checks[phase]++;}
    function invert(){
      // Only integer-knot observations enter the reconstruction.
      const observations=Array.from({length:N+2},(_,k)=>query(2*k)[0]);
      const reconstructed=observations.slice(1,N+1).map((v,i)=>{
        const z=BigInt(i+1)*(observations[i+2]-2n*v+observations[i]);
        if(z%(2n*D)!==0n)throw Error("nonintegral inverse");return z/(2n*D);
      });
      for(let i=0;i<N;i++){if(reconstructed[i]!==f[i+1])throw Error("inverse "+N+" "+i);checks.inverse++;}
    }
    let M0=0n,M1=0n;
    for(let n=1;n<=N;n++){
      const d=BigInt((17*n+3)%11-5);edit(n,d);M0+=d;M1+=d*(D/BigInt(n));
      for(const q of [2*n,2*n+1]){check(q,"append");if(!eq([BigInt(q)*M1-2n*D*M0,2n*D],direct(f,q)))throw Error("moment");checks.moments++;}
    }
    invert();for(let q=0;q<=2*N+2;q++)check(q,"static");
    for(let t=0;t<2*N;t++){
      edit(1+((37*t+11)%N),BigInt((13*t+7)%9-4));
      check(1+((53*t+9)%(2*N+2)),"edit");check(2*N+2,"edit");
    }
    invert();return {N,checks,scaleBits:bits};
  }
  const out=[16,64].map(scenario);
  const witness=[0n,1n,-4n,3n];
  let tailChecks=0;
  if(!eq(direct(witness,4),[1n,1n]))throw Error("witness historical mismatch");
  for(let q=6;q<=32;q++){if(!eq(direct(witness,q),[0n,1n]))throw Error("witness tail mismatch");tailChecks++;}
  return {out,tailChecks,historicalR2:"1",tail:"0",testScope:"Exact half-grid frozen workloads N=16,64; not N=256; no resource-cost parity audit; no author-code replay."};
};
console.log(JSON.stringify(run(),null,2));
```

## Changed belief, contrary evidence and next test

The finite observer identity and inverse survive independent full-phase checks for two sizes, including signed edits. The two-moment witness sharply separates future sufficiency from historical identifiability. It does not imply retrospective edits are mathematically impossible for future-only consumers; the API contract matters. Next: only after an accepted checkpoint receipt, inspect exact target REPORT/RESULT/code, compare exact semantics and frozen populations, audit precharging and bit-width/storage metrics, unsupported-query rejection and stopped cursor; then test N=256 if warranted within the admitted budget. No verdict yet.
