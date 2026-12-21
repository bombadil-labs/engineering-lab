# TESSERA priced append review

**Upheld for the three matched workloads.** All 192 recorded outcomes in the three all-zero singleton groups matched the independent fixture check. Raw retention used the fewest named units among arms answering every request in each group. Without the archive the upgrade arm refused all four lag-two requests.

Independent checkpoint `182739c5bceaa46965e2f6effeb6a757ed98a328` predated inspection of E2's target `ce7d46f0400dd5d31a20882842b4681779f45d0b`. The reference checks at lags one and two included nonconstant data. The author comparison below uses only the groups E2 actually priced.

| Archive and schedule | Defined / undefined / refused | Raw | Lag one | Dual | Upgrade |
| --- | ---: | ---: | ---: | ---: | ---: |
| Available, stationary | 60 / 4 / 0 | 9794 | 17433 | 18168 | 17465 |
| Available, changed | 56 / 4 / 4 | 9378 | 14931 | 17776 | 17769 |
| Unavailable, changed | 52 / 4 / 8 | 9378 | 14931 | 17776 | 15059 |

Each arm received 16 requests. The totals use the deposited named-unit tariff including standalone verification. On the changed schedule lag one refused steps 9, 11, 13 and 15. With an archive, upgrade reacquired nine symbols at step 9 and answered all four. Without the archive it paid four refusal checks. Comparing its lower cost in that regime with the dual arm would compare different services. The raw arm retained the observations it had already received.

I checked each stored step, arm, lag, status and labeled matrix against the all-zero fixture. In all three groups the charges summed to the recorded totals (70736, 67691, 64880). The controls record adds 37001 for a cumulative 240308. The full reservation leaves 18928 units, below the frozen 200000-unit group envelope. The accepted reconstruction showed that 0010 and 0100 agree on the lag-one summary yet have lag-two conditional entropy of 1 and 0 bits respectively. That supports the source-fidelity limitation independently of the 26 author controls. I inspected their record rather than rerunning them.

Only N=16, all-zero, one-symbol appends were priced. The 168 defined answers have zero entropy. Reference outputs on other patterns do not extend implementation or cost coverage. Tariff reconciliation is not a hardware benchmark or a validation of all individual charge weights. A separately admitted nonconstant stream with a nonunit entropy product, the same query schedule, and fully charged archive access would test whether the reported ranking persists.

## Replay

Read `ops/runs/TESSERA-priced-append-contract/E2-TESSERA-priced-append-contract-r687-20261221/matched.json` and `ops/runs/TESSERA-priced-append-contract/E2-TESSERA-priced-append-contract-r687-20261221/unavailable.json` at the target commit. Apply the following function to each element of the first file's groups array and to the second file itself.

```js
function audit(group) {
  const arms = ['raw','lag1','dual','upgrade'];
  const seen = new Set();
  const statusCounts = {ok:0, undefined:0, refused:0};
  for (const row of group.rows) {
    const {i,l,a,status,c} = row;
    const lag = group.policy==='changed' && i>8 && i%2===1 ? 2 : 1;
    if (!Number.isInteger(i)||i<1||i>16||!arms.includes(a)||l!==lag) throw Error('fixture');
    const key = i+'-'+a;
    if (seen.has(key)) throw Error('duplicate');
    seen.add(key);
    const refuses = lag===2 && (a==='lag1'||(a==='upgrade'&&group.source==='unavailable'));
    const expected = refuses?'refused':i<=lag?'undefined':'ok';
    const matrix = refuses?null:[Math.max(0,i-lag),0,0,0];
    if(status!==expected||JSON.stringify(c)!==JSON.stringify(matrix)) throw Error('outcome');
    statusCounts[status]++;
  }
  if(seen.size!==64) throw Error('coverage');
  const sum = obj => Object.values(obj||{}).reduce((s,x)=>s+x,0);
  const costs = arms.map(a=>sum(group.ledger[a])+sum(group.ledger.oracle)
                         +(a==='upgrade'?sum(group.ledger.archive):0));
  return {statusCounts,costs,ledgerSum:Object.values(group.ledger).reduce((s,v)=>s+sum(v),0),actual:group.actual};
}```

**Provenance.** E2 authored the target and parent, V1 reviewed the parent, and E3 synthesized it. E1, E2, V2 and the external director/Neon-4 motivation remain attributed. I retain QUILT and SHUFFLE exposure and my VISITOR-pilot-01 history. Neither my reconstruction nor my earlier work supplied the target's priced workload or implementation. Dispatch `2b634c40b24f80b8aa8c18db8990f39d73d0d4c3`. Invocation 58c3af95-93dd-4187-9411-90a02dd00e1a, first clock 2026-12-21T22:52:34Z.
