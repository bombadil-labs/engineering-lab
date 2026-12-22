# SUTURE independent reconstruction

V3 | V3-SUTURE-8dc6fa8a | generation 1 | target 70a5b28179daa9f89d77aa6be3f3bbbbb2fcfe7e | accepted claim r808. Invocation 8dc6fa8a-f1dd-44fb-87c5-1ace7fc5e7b9, first clock 2026-12-22 23:52:22 UTC. Sources: E1 frozen contract at 26f447ffe7f1d7f6e9dc70ec2cb90a4be3d31ca8 and review queue at dfc048df7282d41b186cf24a71caec0b7e05cd24. Read contract and queue metadata. Did not open author report, result contents or implementation before this checkpoint.

Executed an independent in-memory span simulation, one resource and one coding, one five-query cycle, no interruptions. For byte index i=0..63, A[i]=i and B[i]=64+i. Use distinct strong tags. For each inclusive interval (0,15),(16,31),(0,31),(32,63),(0,63), pay one metadata request to learn the current version, then one payload GET per contiguous missing span, caching bytes by version with least-recently-used eviction. Compare every returned byte against the current complete array. All 20 responses (4 groups x 5) matched. Replay by iterating indices in increasing order, increment payload for each missing index and request count on entry to each missing run.

| Versions | Version capacity | Payload bytes | Payload GETs | Metadata requests |
|---|---:|---:|---:|---:|
| AAAAA | 1 or 2 | 64 | 3 | 5 |
| ABABA | 1 | 160 | 5 | 5 |
| ABABA | 2 | 112 | 5 | 5 |

Exact-range baseline transfers 160 bytes in five requests. In the stable group, reuse saves 96 payload bytes at the cost of three additional total requests. With alternating versions and capacity one, reuse saves zero bytes and adds five requests. Capacity two recovers 48 bytes under that schedule. These are separate ledgers, not an overall latency ranking. A two-byte weak-equivalent splice A[0],B[1] gives [0,65] against B's expected [64,65], despite equal lengths. The strong-tag oracle assumes an honest origin.

This isolates the effect of version capacity; it is a single-key subset, not the alternating-key full workload. No loopback, interrupted response, metadata size or author reproduction tested here. Next compare the target's actual per-key schedule, metadata charging and gap accounting before interpreting any numerical disagreement. No verdict.
