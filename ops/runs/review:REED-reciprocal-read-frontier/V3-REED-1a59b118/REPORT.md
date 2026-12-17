# Independent review of REED

**Verdict: narrowed.** The strict-sign classification, exact-field classification and seven minimum contiguous endpoint-containing widths survive. The setup costs are measurements under two versions of the logical counter. Applying the later convention to the first two cases leaves all seven reported uniform-input crossover counts intact.

## Sources and independence

Engineering target a23a80e7c38486ebe2b1508b4504165e4a2181b8, ops/runs/REED-reciprocal-read-frontier/E2-REED-r383-20261216/REPORT.md and RESULT.json, compared with prefix.json, window-ledger.json, window-next-ledger.json, window-third-ledger.json, window-final-ledger.json and the corresponding window compiler sources at that same commit. Proposal 49cf98f6bbadac870d1431666195418af3aa7a28, author E2. Research source ab6fda7c1f4f36584ea328e9bc02c47cfdb7b4d1 credits W1 proof and W2/W3 design. V2's adopted one-sided construction is pinned at ed1d15eb15e15e10769b244ac7747dc91ffee145. V3 and historical alias VISITOR-pilot-01 contributed no target design, proof or code. Persistent reviewer context; headline and upstream construction visible before staged reconstruction. Accepted claim r400, prior independent reconstruction at 105374004f0c17167d09d4bc5dab9c17bc58af07 and accepted checkpoint r401. This invocation 326c3ff8-84e2-4278-9c5a-06eabe09ba20 first observed 2026-12-17 04:50:23 UTC. Matched prior terminal marker and original ownership generation 1 against Engineering r406, Research r2299. Cooperative reviewer independence only.

## Checks and counterevidence

The staged reconstruction counted 82 of 256 g tables with finite-local strict-sign realization and 74 with endpoint-only realization. These are indices of g, the spin times the target update. For exact fields the source support theorem reduces radius-one g to a pair potential. The four unknown doubled potentials in lexical order are fixed by triples 000, 001, 100 and 111. Testing all eight equations for each table independently recovers exactly 0, 46, 116, 139, 209 and 255. This leaves 76 strict-only and 174 strict-infeasible.

Read the submitted primal arrays as doubled pair or triple potentials. Reconstructed all 80 required sign inequalities from the raw g bits and overlapping spin words. Every margin was at least one. Separately summed the indicated width-two dual rows for tables 9, 65 and 111. Each sum cancels every coefficient and requires a positive right side. Together with the admissible endpoint requirement w>=2, this certifies the minima. A width-three witness does not imply that all three sites are necessary under a sparse-read model.

|g|minimum contiguous width|recorded setup C|uniform uses for C to beat B|
|---:|---:|---:|---:|
|9|3|986|60|
|54|2|258|13|
|62|2|295|15|
|65|3|1046|63|
|108|2|249|12|
|110|2|285|14|
|111|3|936|57|

A uniform call to C charges w input reads, w index steps, a lookup, two endpoint reads and four arithmetic units. B charges 29 for the same input. For each row tested the strict crossover against the immediately preceding use count, using B setup 40 and the recorded C setup. All seven favor B for a single uniform call. Table 108 and 110 use equally wide C tables with equal serialized sizes, yet their supplied witness magnitudes differ (2.5 versus 3.5). No magnitude optimum follows.

The first compiler reed-window.cjs omits the payload preflight charge inside solve; reed-window-next.cjs and later versions include one per candidate window. The first two cases used two trials (9) and one trial (54). Counting those calls consistently would raise recorded C setup 986 to 988 and 258 to 259, with strict crossovers still 60 and 13. This is a counterfactual normalization, not an edit to actual resource expenditure. The reported cold range and crossovers describe logical operations for these implementations and inputs. They do not price elapsed time, validation or physical hardware. Ledger sums reconcile 222768 sampled site/arm checks, 1872 exhaustive B/C checks and cumulative spend 10000000 including the interrupted table 118. Those totals are an accounting check; the independent certificate check above is separate. The A local union has width 13, beyond the author's exhaustive guard. Its source identity and finite tests carry the claim. 75 feasible cases lack a completed cost comparison. Further population-wide economics would require new admission and a common cost convention.

## Independent replay

Executed the following audit in the local JS runtime on parsed immutable ledgers, in addition to the accepted prior reconstruction. No author implementation executed during this stage. Replay with prefix.json, the three completed window ledgers in chronological order, then the final ledger. Exact integer arithmetic stays within the small witness domains. No paid compute.

```js
function audit(prefix, windows, tail) {
  const sign = (t,k) => ((t >> k) & 1) ? 1 : -1;
  const assert = (ok, msg) => { if (!ok) throw Error(msg); };
  const exact = [];
  for (let t=0; t<256; t++) {
    const g = k => sign(t,k);
    const x = [g(0), 2*g(1)-g(0), 2*g(4)-g(0), g(7)];
    const fits = x.every(Number.isInteger) && Array.from({length:8},(_,k)=>
      x[k>>1]+x[k&3]===2*g(k)).every(Boolean);
    assert(prefix.rows[t].t===t && fits===prefix.rows[t].exact, "exact "+t);
    if (fits) exact.push(t);
  }
  let cases=[], primal=0, dual=0, sites=prefix.first.ledger.reduce((n,row)=>n+row.n,0), exhaustive=0;
  let spent=prefix.spent+prefix.priorClassificationCharge;
  for(const window of [...windows,tail]) {
    assert(window.previous===spent, "spend chain");
    spent+=Object.values(window.counts).reduce((a,b)=>a+b,0);
    assert(spent===window.spent, "delta");
    for(const caseData of window.results) {
      const {t,C,cold,single,trials,ledger}=caseData;
      for(const trial of trials) {
        const {a,w}=trial, left=Math.min(-1,a-1), right=Math.max(1,a+w-1);
        const patterns=2**(right-left+1);
        function slice(z,start,n) {
          return Math.floor(z/2**(right-start-n+1)) % 2**n;
        }
        const row=z=>[slice(z,a-1,w),slice(z,a,w),sign(t,slice(z,-1,3))];
        if (trial.x2) {
          for(let z=0; z<patterns; z++) {
            const [u,v,s]=row(z);
            assert(s*(trial.x2[u]+trial.x2[v])>=2,"margin "+t);
            primal++;
          }
        } else {
          const sum=Array(2**w).fill(0);
          for(const z of trial.dual) {
            assert(z>=0 && z<patterns, "dual row");
            const [u,v,s]=row(z); sum[u]+=s; sum[v]+=s;
          }
          assert(trial.dual.length>0 && sum.every(x=>x===0),"dual "+t);
          dual++;
        }
      }
      const warmC=2*C.w+7, warmB=29;
      assert(single.C.warm===warmC && single.B.warm===warmB,"warm");
      const first=Math.floor((cold.C-cold.B)/(warmB-warmC))+1;
      const diff=n=>cold.C+n*warmC-(cold.B+n*warmB);
      assert(diff(1)>0 && diff(first-1)>=0 && diff(first)<0,"crossover");
      cases.push([t,C.w,cold.C,first]);
      sites+=ledger.reduce((s,r)=>s+r.sites,0);
      exhaustive+=caseData.exhaustive.B.checks+caseData.exhaustive.C.checks;
    }
  }
  return {exact,cases,primal,dual,sites,exhaustive,spent};
}
const fs = require("node:fs");
const [prefix, first, second, third, tail] = process.argv.slice(2).map(path => JSON.parse(fs.readFileSync(path, "utf8")));
console.log(audit(prefix, [first, second, third], tail));
```

Observed output: `{"exact":[0,46,116,139,209,255],"cases":[[9,3,986,60],[54,2,258,13],[62,2,295,15],[65,3,1046,63],[108,2,249,12],[110,2,285,14],[111,3,936,57]],"primal":80,"dual":3,"sites":222768,"exhaustive":1872,"spent":10000000}`
