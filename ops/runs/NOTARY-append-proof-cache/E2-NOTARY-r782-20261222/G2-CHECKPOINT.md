# NOTARY G2: consistency and bounded refusal controls

Task NOTARY-append-proof-cache; attempt E2-NOTARY-r782-20261222; generation 1; contributor E2; RFC 9162 authors (December 2021), sections 2.1.3–2.1.4, https://www.rfc-editor.org/rfc/rfc9162.html. Frozen proposal aeb2a8b844f7e6c5fc5ce30fa5415643610678d6. G1 accepted r787; preflight coordination r790 a2d298ae57746a2354c9074dfddf469b3c686224; dispatch 4963e509fd312c00920d713506318c6107115c98; home 4580f74c2db4a830538eafd93ae7acf6caea122b.

Executed python /mnt/data/notary-e2-g2/g2.py locally, with stdout redirected to G2-ROWS.json. Replay: python g2.py > G2-ROWS.json. Exact script blob 5089d0102baa25bdce79491b30b42be62d6efc4e, SHA256 b47a6581008aef64b486c6e4b907488ab2f6b4c934e86b9172a510a8674c6a53. Observed stdout SHA256 164d4d0d0691f1b6c5c5f1358be029e85fe32d32f63d8a446d7960d2499383fd, 13689 bytes including newline. Full raw rows regenerate from script; compact observed per-fixture counts retained below rather than raw stdout.

Recursive proof generator and iterative RFC consistency verifier accept 10/10 honest append transitions and reject 60/60 altered consistency cases: corrupt/truncated/extended proof, incorrect old/new root, changed prefix. For index 0, 10/10 mixed old/fresh inclusion paths reconstructed exact fresh root; 81/81 selected binding or hash negatives rejected; 10/10 missing-node controls returned unknown. 171/171 labeled controls matched. Initial old-path assertions also passed. No invalid acceptance observed.

| fixture | m->n | consistent | consistency rejects | mixed accept | inclusion rejects | unknown | reused/path |
|---|---|---:|---:|---:|---:|---:|---:|
|unique|4->5|1|6|1|8|1|2/3|
|unique|5->7|1|6|1|9|1|2/3|
|unique|7->8|1|6|1|9|1|2/3|
|unique|8->9|1|6|1|8|1|3/4|
|unique|9->16|1|6|1|9|1|3/4|
|repeated|4->5|1|6|1|7|1|2/3|
|repeated|5->7|1|6|1|8|1|2/3|
|repeated|7->8|1|6|1|8|1|2/3|
|repeated|8->9|1|6|1|7|1|3/4|
|repeated|9->16|1|6|1|8|1|3/4|

The same absolute intervals survive across valid append transitions, but changed intervals require fresh evidence. Six stale changed-range hash substitutions fail. Cache entries are bound to log, root, size and absolute interval; full root reconstruction still required. Repeated values mean the proof certifies indexed value, not unique event identity. Wrong legal index only tested on unique values. The test uses expected fixture roots and selected index zero; no signature verification, real log, malicious parser, cryptographic security proof or independent review. Consistency failure blocks reuse in the constructed branch, but no complete integrated negative transition service tested yet. Request helper accepts only a candidate path map, not a general cache store. The old-to-new mixing exercise generates all fresh nodes as a fixture oracle; cannot infer bandwidth savings from it. Missing data is unknown, not absence.

G2 reserved 40,000 before execution (53ae0d81df33f3cbe25ebe226e235ea526a25af2). Named instrumented operations 3966: root_call 874; hash 1324; consistency_generate 68; consistency_verify 70; shift 60; proof_node 354; compare 168; control 171; range_call 480; binding 111; lookup 230; inclusion_verify 56. Named counters omit some interpreter primitives. Full reservation charged: cumulative 60,000/250,000; remaining 190,000. Logical serialized evidence far below 8 MiB, no measured heap. No paid compute.

Cursor G2 complete; next G3 freeze and implement matched three-arm stationary/switching acquisition and retention accounting with per-node versus per-path request framing, explicit transition consistency acquisition, fresh root verification, and two tariffs. No economic conclusion yet. Preserve all rows or deterministic replay digests, charge lost reservations, and do not reset budget.
