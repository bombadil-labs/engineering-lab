# Independent reconstruction before author comparison

Target 9870429fb1a09a68b818f12f58e0743be4778ac1; frozen design 64dd64f23d8c7bd9d53d7d4ec7bacab547da9f5f. Invocation 53f08e6e-b356-45b1-97ef-f8c122f22594. Admission receipt accepted at revision 86. Read queue metadata and frozen proposal; did not open author's report, code or derivation. Separate implementation in verify.js executed in JS tool. No external compute.

The continuation relation for Q is G~G' iff Q(G union H)=Q(G' union H) for every H (and selector). It is a congruence: replace H by K union H; both arguments can be substituted independently. Any deterministic per-replica summary that permits exact answers must refine it, since a same-summary pair must yield identical answers against every other replica. For a fixed deletion e, deletion distributes over set union. Ordinary partition join represents connectivity of union. Saturating connected terminal states to top is a join congruence, since terminal connectivity persists under addition. Pointwise deleted saturated partitions therefore support the eleven queries. Exact class equivalence below tests minimality. The cut oracle checks each selector against the absence of a terminal-separating cut.

Executed output:
```json
{
  "N": 1024,
  "edges": [
    [
      0,
      1
    ],
    [
      0,
      2
    ],
    [
      0,
      3
    ],
    [
      0,
      4
    ],
    [
      1,
      2
    ],
    [
      1,
      3
    ],
    [
      1,
      4
    ],
    [
      2,
      3
    ],
    [
      2,
      4
    ],
    [
      3,
      4
    ]
  ],
  "counts": {
    "Q0": 38,
    "Q1": 305,
    "current_bit": 2,
    "current_vector": 42,
    "partition": 52,
    "saturated": 38,
    "deleted_saturated_vector": 305
  },
  "checks": {
    "current_bit": {
      "Q0": {
        "classes": 2,
        "adequate": false,
        "witness": {
          "g": 0,
          "g2": 1,
          "h": 64,
          "selector": "none",
          "a": 0,
          "b": 1
        }
      },
      "Q1": {
        "classes": 2,
        "adequate": false,
        "witness": {
          "g": 0,
          "g2": 1,
          "h": 64,
          "selector": "none",
          "a": 0,
          "b": 1
        }
      }
    },
    "current_vector": {
      "Q0": {
        "classes": 42,
        "adequate": false,
        "witness": {
          "g": 0,
          "g2": 1,
          "h": 64,
          "selector": "none",
          "a": 0,
          "b": 1
        }
      },
      "Q1": {
        "classes": 42,
        "adequate": false,
        "witness": {
          "g": 0,
          "g2": 1,
          "h": 64,
          "selector": "none",
          "a": 0,
          "b": 1
        }
      }
    },
    "partition": {
      "Q0": {
        "classes": 52,
        "adequate": true,
        "witness": null
      },
      "Q1": {
        "classes": 52,
        "adequate": false,
        "witness": {
          "g": 3,
          "g2": 17,
          "h": 66,
          "selector": [
            0,
            1
          ],
          "a": 0,
          "b": 1
        }
      }
    },
    "saturated": {
      "Q0": {
        "classes": 38,
        "adequate": true,
        "witness": null
      },
      "Q1": {
        "classes": 38,
        "adequate": false,
        "witness": {
          "g": 8,
          "g2": 9,
          "h": 64,
          "selector": [
            0,
            4
          ],
          "a": 0,
          "b": 1
        }
      }
    },
    "deleted_saturated_vector": {
      "Q0": {
        "classes": 305,
        "adequate": true,
        "witness": null
      },
      "Q1": {
        "classes": 305,
        "adequate": true,
        "witness": null
      }
    }
  },
  "exact": {
    "Q0_sat": true,
    "Q1_deleted_sat": true
  },
  "cutChecks": 11264,
  "pairs": 1048576,
  "signatureQueries": 11534336
}
```

Cost is ceil(log2(classes)) fixed-width ideal index, not measured protocol cost. Counterexamples use lexicographic edge ordering in output. Next compare target's exact counts, witnesses and scope after accepted checkpoint. No dynamic deletion or CRDT claim.
