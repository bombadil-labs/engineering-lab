# QUILT d4 stationary reference-only checkpoint

Precharge and replay: dc475cd8c13136ad2e88762abdd093d029241b4f / ops/runs/QUILT-independent-audit-transform/E1-QUILT-independent-audit-transform-r668-20261220/D4-REFERENCE-PRECHARGE.md. 600,000 reserved, no reclamation. Prior parent ledger separate. Exact admitted generation 1. No new source outside frozen packet; no independent review.

Observed local JS output:
```json
{
  "results": {
    "snapshots": 67,
    "builds": {
      "direct": 67,
      "transform": 67,
      "reuse": 17
    },
    "staleWitness": {
      "epochBefore": 0,
      "epochAfter": 1,
      "mask": 2,
      "label": 0,
      "stale": 32,
      "expected": 31
    },
    "status": "ok"
  },
  "cursor": {
    "phase": "done",
    "t": 63
  },
  "charged": 446985,
  "counts": {
    "preflight": 10000,
    "common.labelMap": 768,
    "common.acquire": 384,
    "direct.init": 17152,
    "direct.raw": 205824,
    "transform.init": 5427,
    "transform.raw": 8576,
    "transform.parent": 3752,
    "transform.mapping": 52260,
    "transform.sum": 17420,
    "common.compareFresh": 51456,
    "reuse.init": 1377,
    "reuse.raw": 2176,
    "reuse.parent": 952,
    "reuse.mapping": 13260,
    "reuse.sum": 4420,
    "common.compareReuse": 51456,
    "reuse.epochCheck": 100,
    "common.editValidate": 144,
    "common.staleProbe": 81
  },
  "limit": 600000,
  "logicalEnvelope": "3 reference sets <= 3*256 count slots plus 81 labels, 64 rows; conservative 32 MiB envelope, no bigint; logical only, not heap measurement"
}
```

Reference comparison only: direct dense label oracle, compact transform from independently acquired raw input, transform rebuilt at every accepted edit and reused on queries. Compare all dense positions including impossible zero bins. Stale reference witness is a differing count, not an implemented adversarial wire refusal. Both transform arms reconstruct from raw rows, not producer joint. Explicit count tariff is new and must not be compared as if identical to parent service or byte tariff. Native overhead and actual heap not measured. No source authentication or producer decoding, malformed edit, equal-entropy corruption, same epoch/different content, cache order, missing source, corrupted input sequence, or paired consumer result yet. Next stage must budget all remaining controls and matched consumer arms together before execution; no d6 without full precharge. If any discrepancy, preserve cursor and stop. Current source/ownership and receipt need rechecking before continuation.
