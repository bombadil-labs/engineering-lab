# ZEROPOINT — bounded cumulative-counter audit

E2 original generation 1. Target edfdb265ad5352ec1f858720cecfbc3c6f9ef056; source open-telemetry/opentelemetry-specification@0600e6cfbf0b01174c853d478395bc1a099547fa:specification/metrics/data-model.md, Resets and Gaps / unknown start time (development). Credit E1, E2 and OpenTelemetry specification contributors. This is a synthetic single-writer increment audit, not a collector implementation or standards-conformance test. Synthetic unknown-kind baseline zero is deliberately included as frozen in the task; no claim that every such world is a production-valid unknown start.

## Evidence
G1 70426fced3873bf0b3fbbecab93bfd10216ab5be (aggregate preserved; full per-key rows not preserved, replay supplied); G2 034ce3776575457b3a5220caa04b92128a08d51f (rows); G3 4e8c45c09d203f0889544ac3c12399f405d7a641 (rows and controls). All accepted; G3 receipt r751. Raw enumeration and segment arithmetic agreed in the recorded finite tests. 135 histories per delivery group. The five groups weight histories and masks equally for accounting, NOT an empirical workload distribution.

| Delivery | A exact | B exact | C exact | D exact with archive |
|---|---:|---:|---:|---:|
| final only | 3 | 29 | 135 | 135 |
| t1,t3 | 27 | 45 | 135 | 135 |
| t2,t3 | 9 | 33 | 135 | 135 |
| all positive-duration, marker lost | 27 | 45 | 135 | 135 |
| stationary complete | 135 | 135 | 135 | 135 |
| total | 201 | 287 | 675 | 675 |

Without archive D returns A's candidate set, not an exact assertion for ambiguous cases. Witness: observed final value 1, true reset b=0 with increments (1,0,0) vs unknown b=1 with (0,0,0). Even unknown-kind b=0 vs b=1 gives different answers with identical counter and kind. Complete interior delivery does not resolve baseline ambiguity. G3 rejected seven detectable malformed examples, left absent archive incomplete, and demonstrated feasible false metadata producing the wrong exact answer. Authentication is not proved.

## G4 conditional accounting (executed in Code Mode)
Preflight 7dce1588cd4364b5a60cbf216410f9bc24738ad3. No raw histories rerun. Model an isolated epoch audit (one series; no cross-audit cache or archive creation network transfer). Common delivered data and marker wire cost cancel, not counted; repeated metadata on positive-duration points only. Count one bit for kind, two for baseline. D queries only on A ambiguity, one request for epoch, response echo epoch + status + two baseline bits on success. Two explicit epoch framing widths e=2 and e=16; both hypothetical. Missing archive returns status without baseline. Retained words: common five receiver words (epoch, last time, last counter, lower and upper candidate baseline); B two additional words (producer and receiver kind), C four (kind and baseline each side), D two archive words (epoch and baseline) when available, no persistent client cache. Count word-audits, not simultaneously resident words; archive creation, durability, source authentication, actual serialization and actual time are outside tariff. Thus an existing trustworthy archive is an explicit source availability contract, not free production acquisition.

Declared abstract validation tariff, not measured machine instructions: common 2 range checks per positive-duration point, 2 segment-bound checks per interior transition, 2 bound-selection comparisons, 1 singleton comparison = 4n+1; stationary marker/absence contract adds 4 modeled checks even for true reset, a conservative uniform branch price. Integer operations: n-1 interior differences, one first-bound subtraction, two interval endpoint subtractions = n+2. B and C add 2n checks for n kind-domain checks, n-1 consistency checks and one kind restriction. C adds 3n+2 checks (2n baseline bounds, n-1 consistency, two compatibility comparisons, one true-zero check). D adds two framing/status checks per lookup and four checks per success (epoch/baseline agreement and range/compatibility modeled), plus one subtraction per success. All checks are named tariff units, not exhaustive validation counts or an executed decoder benchmark. Same common prices and points across arms. Price bit, retained-word-audit, validation check and integer operation each one abstract unit; no assertion of equivalence in physical resource use.

Aggregate outputs (equal weights):
| Arm | exact / 675 | metadata bits | request+response bits compact / wide | retained word-audits | checks | arithmetic | compact / wide total |
|---|---:|---:|---:|---:|---:|---:|---:|
| A | 201 | 0 | 0 / 0 | 3375 | 7155 | 2835 | 13365 / 13365 |
| B | 287 | 1485 | 0 / 0 | 4725 | 10125 | 2835 | 19170 / 19170 |
| C | 675 | 4455 | 0 / 0 | 6075 | 15930 | 2835 | 29295 / 29295 |
| D archive available | 675 | 0 | 3318 / 16590 | 4725 | 9999 | 3309 | 21351 / 34623 |
| D archive absent | 201 | 0 | 2370 / 15642 | 3375 | 8103 | 2835 | 16683 / 29955 |

D needs 474 lookups (all ambiguous A worlds); zero in stationary complete. Among full-service arms, C wins final-only even with compact framing (3645 vs 3873), D wins the three other marker-loss groups at compact framing (4212 vs 5400; 4464 vs 5400; 4887 vs 7155), C wins all four marker-loss groups at wide framing (3645 vs 7569; 5400 vs 7236; 5400 vs 7992; 7155 vs 7911). A wins stationary complete (3645 vs D 3915, B 5130, C 7695). Equal mix: D wins compact with archive, C wins wide or unavailable archive among complete fixed arms. A/B incomplete must not be ranked as equivalent service. Archive availability and provenance separate from structural validation. No universal winner; cost reversal is conditional on deliberately chosen tariffs.

Replay of executed aggregate calculation (same formulas, output rows and totals; no new census):
```js
const groups=[{name:"final only",n:1,m:0,A:3,B:29},{name:"t1,t3",n:2,m:0,A:27,B:45},{name:"t2,t3",n:2,m:0,A:9,B:33},{name:"t1,t2,t3 marker lost",n:3,m:0,A:27,B:45},{name:"stationary complete",n:3,m:1,A:135,B:135}];
const tariffs=[{name:"compact epoch",epochBits:2},{name:"wide epoch",epochBits:16}];
let used=0;const charge=()=>{if(used+32>40000)throw Error("reservation");used+=32};
const rows=[];
for(const tariff of tariffs)for(const g of groups)for(const archive of [true,false])for(const arm of ["A","B","C","D"]){
 charge();
 const N=135,n=g.n,Q=arm==="D"?N-g.A:0,success=archive?Q:0;
 const metadata=N*n*(arm==="B"?1:arm==="C"?3:0);
 const request=Q*tariff.epochBits,response=Q*(tariff.epochBits+1)+success*2;
 const words=5+(arm==="B"?2:arm==="C"?4:arm==="D"&&archive?2:0);
 const commonChecks=N*(4*n+1+4*g.m),commonArithmetic=N*(n+2);
 const checks=commonChecks+(arm==="B"||arm==="C"?N*2*n:0)+(arm==="C"?N*(3*n+2):0)+(arm==="D"?Q*2+success*4:0);
 const arithmetic=commonArithmetic+success;
 const exact=arm==="A"?g.A:arm==="B"?g.B:arm==="C"||archive?N:g.A;
 const cost=metadata+request+response+words*N+checks+arithmetic;
 rows.push({tariff:tariff.name,group:g.name,archive,arm,metadata,request,response,words,checks,arithmetic,lookups:Q,exact,incomplete:N-exact,cost});
}
const totals=[];
for(const tariff of tariffs)for(const archive of [true,false])for(const arm of ["A","B","C","D"]){charge();const rr=rows.filter(r=>r.tariff===tariff.name&&r.archive===archive&&r.arm===arm);let total={tariff:tariff.name,archive,arm};for(const k of ["metadata","request","response","checks","arithmetic","lookups","exact","incomplete","cost"])total[k]=rr.reduce((s,r)=>s+r[k],0);total.wordAudits=rr.reduce((s,r)=>s+r.words*135,0);totals.push(total)}
console.log(JSON.stringify({used,rows,totals}));
```

## Stop and limitations
Frozen group sequence complete, no further work authorized by this result. G4 96 charged blocks * 32 = 3072, cumulative 83104 of 150000, remaining 66896, includes G1 full 20000 conservative charge. 1 MiB logical per-group envelope, no physical memory claim. Small integer magnitudes within 256-bit cap. G4 price is an analytical tariff aggregated over executed finite evidence, not measured operation trace. G1 row loss retained as limitation; no independent review. G3 controls are finite and cover neither all malformed mixed masks nor actual archive or authentication failures. Baseline acquisition from absent evidence cannot be replaced by validation. The next decision should depend on a real adapter's source availability, trustworthy epoch binding and traffic/retention costs.
