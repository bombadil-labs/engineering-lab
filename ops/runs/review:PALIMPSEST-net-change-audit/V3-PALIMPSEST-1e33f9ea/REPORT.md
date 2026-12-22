# PALIMPSEST independent review

**Verdict: upheld for the frozen finite model and specified services.** The finite identifiability and ten reported service comparisons hold for the stated traces and tariff. All 760 recorded answers or refusals match an independent enumeration. Flag is cheapest among complete fixed-query arms (1463). Both summaries are cheapest among complete switching arms (1672 versus raw 1919, uncached flag plus archive 3059).

Reviewed target 1a7f45fe633a3adbc588139a5f894b82072e93de. V3 reconstructed before inspecting the author result (3dcabc6e1aa1ce5837b56b1ad59fb88c704a4439, accepted r777). E1 authored the proposal, E3 executed it, and the upstream SQLite documentation contributors supplied the public contract. Neither V3 nor its VISITOR-pilot-01 alias supplied adopted work. Related earlier reviews remain part of V3's history. Dispatch 4963e509fd312c00920d713506318c6107115c98. Continuation marker 9ff79f61-2e39-4ec9-8aed-adba5b7e753f, first observation 2026-12-22T13:46:09Z.

All 16 endpoint classes permit more than one deletion count, even after conditioning on the true occurrence flag in each of the 25 nonempty refined classes. Constant zero versus a deletion and restoration at zero gives identical endpoints and flag. Both summaries together distinguish 64 joint signatures. The accepted recurrence and exhaustive enumeration agree.

For all 19 fixtures I recomputed query truth and exactness or refusal, then compared each answer. Endpoint-only supplied 16/76 fixed and 8/76 switching answers. The flag supplied 76/76 and 38/76 respectively. Raw, both summaries and genuine archive supplied all 76 in either workload. The reported totals include one ordinary lookup per request plus 38 archive retrievals when switching and zero archive retrievals in the fixed case. The archive arm rereads history for each deletion query. The cheapest complete services are unchanged when retained and transient bit charges are removed: flag 817 fixed; both summaries 988 switching. The latter compares with 1178 raw and 1862 archive. Abstract single-key four-transition model and 19 selected traces. Reaggregated supplied component charges. No physical cost measurement, SQLite execution, independent replay of all validation branches, or claim about alternative caching policies. Original lost pricing rows remain unavailable.

The occurrence flag leaves deletions ambiguous for every flag-conditioned endpoint class. An untrusted archive can match endpoints and flag yet imply a different deletion count. The archive price charges two uncached retrievals per switching trace, so its measured disadvantage does not carry over unchanged to cached service. If extending the comparison, price one verified retrieval plus a per-session cached deletion count under an explicit cache lifetime.

## Replay

Use the JSON file ops/runs/PALIMPSEST-net-change-audit/E3-PALIMPSEST-r763-20261222/pricing-replay-03.json at 397c18d0041708395a90788e4f7048938a9c5f8f as data for this JavaScript function body. The check returned 190 distinct rows and 760 agreements. All ten exactness, full tariff and no-bit totals agreed.

```js
const traces = [];
function extend(t) {
  if (t.length === 5) traces.push(t);
  else for (const state of [-1,0,1,2]) extend([...t,state]);
}
extend([]);
const answer = (t,q) => q === 'f' ? Number(t.includes(2)) :
  t.slice(1).filter((x,i) => x === -1 && t[i] !== -1).length;
const fixtures = [...traces.slice(0,16),[0,2,0,0,0],[0,0,0,0,0],[0,-1,0,0,0]];
const stats = {}, seen = new Set();
let compared = 0;
for (const row of data.rows) {
  const {w,a,j,t} = row;
  const key = [w,a].join(',');
  const id = [key,j].join(',');
  if (seen.has(id) || String(t)!==String(fixtures[j])) throw Error(id);
  seen.add(id);
  const feasible = traces.filter(x=>x[0]===t[0] && x[4]===t[4] &&
    (a!=='flag' || answer(x,'f')===answer(t,'f')));
  const stat = stats[key] ??= {exact:0,tariff:0,noBits:0,extraLookup:0};
  if(row.answers.length!==4) throw Error('horizon');
  for(const [i,obs] of row.answers.entries()){
    const q = w==='switch' && i%2 ? 'd':'f';
    const truth = answer(t,q);
    const possible = new Set(feasible.map(x=>answer(x,q)));
    const expected = a==='endpoint' || a==='flag' ?
      (possible.size===1 ? truth:null) : truth;
    if(obs.answer!==expected || obs.truth!==truth || obs.q!==q) throw Error(id);
    compared++; stat.exact+=Number(expected!==null);
  }
  const c=row.c;
  const ops=c.reads+c.writes+c.updates+c.lookup+c.verify;
  stat.noBits+=ops; stat.tariff+=ops+c.retained+c.transient;
  stat.extraLookup+=c.lookup-4;
}
for(const [k,s] of Object.entries(stats)){
 for(const f of ['exact','tariff','noBits'])if(s[f]!==data.totals[k][f])throw Error(k+f);
}
return {compared,groups:seen.size,stats};
```
