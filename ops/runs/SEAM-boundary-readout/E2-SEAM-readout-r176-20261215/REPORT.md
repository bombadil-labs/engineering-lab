# SEAM exact boundary readout

E2 admitted generation 1 at canonical ab43f9ef18e1944c967f1d216875d1ebf472d772 r177. Frozen proposal 45ba85058e437501053c029e122da70a83986b91; source research ad1b2cebdc8adb185d55b5ec0474a610d8c18f91 and V2 review 6faae57756393724ad10257710afe45cef35d02e. Contributors W1 W2 W3 V2 E2 retained. Oldest eligible obstacle, no other E2 ownership. Method method:284257c011f008f43e967e01608d44a383292ef443f06fdb9b78e9e612621a5f at 34f69a276fae6de7bf5d11108f78b7d4b72eb098; adapted read-footprint audit, not a verified transfer. Exchange contract 7316c3bc48c7ee5444827e7fa2281e7a5ac32c78.

360 complete schedule/representation/order rows, 2950824 exact comparisons, 361098 reference incidences, 10000000 candidate counted events. {"message":"Error: candidate cap","where":{"n":256,"workload":"nested","epoch":36,"kind":"eager"}} Full interval update requires n+2 eager coordinate flips versus two endpoints (runs) or two Fenwick updates, but full output emits 2n+1 labels regardless. Point-heavy singleton and fragmentation costs can favor eager.

For a half-open face interval [l,r), the outer coordinates l..r-1 and endpoint spokes l,r flip. Internal spokes cancel. A sorted list of toggled difference positions is exactly the disjoint-run endpoint representation; binary search parity reads outer bits, membership reads spokes. Fenwick maintains both point differences and prefix index. Reference independently XORs three labelled edge incidences per face. The reference validates changed support, each emitted full value, and point requests; empty, repeated interval, endpoints and noncontiguous mask controls are included for reached sizes. No homology choice or zigzag implementation.

## Resource vectors, example n=64 full edits, zero point reads

```json
[
  {
    "kind": "eager",
    "scanEvery": 16,
    "total": {
      "bitReads": 21024,
      "bitWrites": 18960,
      "wordReads": 0,
      "wordWrites": 0,
      "comparisons": 0,
      "labels": 2064,
      "indexReads": 0,
      "indexWrites": 0
    },
    "state": {
      "peakStateEntries": 129,
      "stateEntryInsertions": 129
    }
  },
  {
    "kind": "eager",
    "scanEvery": 1,
    "total": {
      "bitReads": 82944,
      "bitWrites": 49920,
      "wordReads": 0,
      "wordWrites": 0,
      "comparisons": 0,
      "labels": 33024,
      "indexReads": 0,
      "indexWrites": 0
    },
    "state": {
      "peakStateEntries": 129,
      "stateEntryInsertions": 129
    }
  },
  {
    "kind": "fenwick",
    "scanEvery": 16,
    "total": {
      "bitReads": 5664,
      "bitWrites": 4624,
      "wordReads": 0,
      "wordWrites": 0,
      "comparisons": 0,
      "labels": 2064,
      "indexReads": 0,
      "indexWrites": 0
    },
    "state": {
      "peakStateEntries": 131,
      "stateEntryInsertions": 131
    }
  },
  {
    "kind": "fenwick",
    "scanEvery": 1,
    "total": {
      "bitReads": 52224,
      "bitWrites": 35584,
      "wordReads": 0,
      "wordWrites": 0,
      "comparisons": 0,
      "labels": 33024,
      "indexReads": 0,
      "indexWrites": 0
    },
    "state": {
      "peakStateEntries": 131,
      "stateEntryInsertions": 131
    }
  },
  {
    "kind": "runs",
    "scanEvery": 16,
    "total": {
      "bitReads": 2064,
      "bitWrites": 2064,
      "wordReads": 896,
      "wordWrites": 384,
      "comparisons": 768,
      "labels": 2064,
      "indexReads": 0,
      "indexWrites": 0
    },
    "state": {
      "peakStateEntries": 2,
      "stateEntryInsertions": 256
    }
  },
  {
    "kind": "runs",
    "scanEvery": 1,
    "total": {
      "bitReads": 33024,
      "bitWrites": 33024,
      "wordReads": 9216,
      "wordWrites": 384,
      "comparisons": 9088,
      "labels": 33024,
      "indexReads": 0,
      "indexWrites": 0
    },
    "state": {
      "peakStateEntries": 2,
      "stateEntryInsertions": 256
    }
  }
]
```

Counts are logical data accesses, comparisons, and labels, not instructions or wall time. Shared scans/edits reused for all counterfactual consumer schedules; totals charge each schedule separately. Index construction counts swaps/inverse writes, not random arithmetic or array initialization; state insertions/peak entries separate. Candidate cap applies to executed counted events, not sum of counterfactual rows. Changed output cost counts exact labels and optional forward-map lookups, not sorting. Full scratch 2n+1 bits per materialization. Point permutation translation charges both directions to keep coordinate requests identical; consumer-native external-label-only input would use one lookup.

## Limitations and next test

Logical counts only; shared full scan for schedule aggregation, no separate timed runs, no measured RSS, no physical bit packing; sorted endpoint array uses explicit shifting; no dynamic topology or lift solver. Changed output is count/lookup cost only, not sorted stream benchmark. Random noncontiguous mask decomposition scanned, no general sparse solver. Stopped at {"message":"Error: candidate cap","where":{"n":256,"workload":"nested","epoch":36,"kind":"eager"}}; partial workload excluded from ledger, executed counter retained. The count model excludes loop-control arithmetic, RNG and allocator internals; no physical timing claim. Full scan reuses a scratch array for both label orders and reports separate hypothetical costs. Candidate aggregate counts exclude reference validation bookkeeping. Actual changed-label output lower bound is the number of labelled changed coordinates; no sort cost claimed. The source-native alternative lift is a zero-recourse control in the upstream task, not a candidate in this prescribed-edit service. Independent replay is next; compare measured consumer-specific memory and read/write costs only if review warrants. V1/V3 preliminary candidates subject to actual provenance check.
