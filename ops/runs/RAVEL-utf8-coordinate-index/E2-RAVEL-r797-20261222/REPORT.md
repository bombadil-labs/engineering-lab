# RAVEL — UTF-8 coordinate indexing, bounded partial result

Task RAVEL-utf8-coordinate-index; attempt E2-RAVEL-r797-20261222; generation 1. E2 execution, E1 frozen proposal, F. Yergeau RFC 3629 (November 2003). Target c908a076b7ce5e9436840ef361a9292c21905013; home 4580f74c2db4a830538eafd93ae7acf6caea122b; Dispatch 4963e509fd312c00920d713506318c6107115c98; observed coordination 786b9c41b4b7fc7ed22de9dbc53b2d1d01f356b9 r809. Claim and G1–G4 receipts r798/800/802/804/806 each match original command blob and exact receipt file. Original lane head 652c3f3eeba16231bdd82c8d1742d09663fa8c92. Registered context and prior terminal invocation checked, actual model routing unknown. No fresh-context claim.

## Result

The bounded UTF-8 coordinate adapter passes all completed guarded comparisons: G1 strict-decoder agreement 110/110 and full-scan classification 1380/1380; G2 separate classification oracle 4140/4140 on small fixtures; G3 long probes 300/300 and guard controls 18/18; G4 six matched economic groups, 240/240 arm-query answers. Unsafe prefix leading-byte count gives 426 wrong definitive answers in G1. Unit-operation costs reverse with retention: at both 4 and 16 queries scan wins switching/capacity-one, sparse wins stationary and switching/capacity-two. At horizon 16 sparse4 costs 734 stationary and 1039 switching/capacity-two versus scan 4431; sparse4 costs 5225 switching/capacity-one versus scan 4431. No universal crossover.

| Horizon / workload / retention capacity | Scan | Dense | Sparse4 | Sparse16 |
|---|---:|---:|---:|---:|
| 4 stationary fixed / 1 | 891 | 688 | 387 | 378 |
| 4 switching alternating / 1 | 891 | 1978 | 1033 | 1012 |
| 4 switching alternating / 2 | 891 | 1334 | 711 | 714 |
| 16 stationary fixed / 1 | 4431 | 844 | 734 | 1067 |
| 16 switching alternating / 1 | 4431 | 9874 | 5225 | 5296 |
| 16 switching alternating / 2 | 4431 | 1502 | 1039 | 1422 |

Unit named service operations, shared fixture/oracle charged separately to experimental budget. Peak index bytes per resident snapshot: scan 0, dense 1176, sparse4 148, sparse16 52. Two resident snapshots double the index-only values. No measured physical cost. G4 uses two equal-length shifted alternating-width versions, not all planned patterns.

## Counterevidence and limitations

- Unsafe count yields 426 wrong definitive outputs, including interior-byte and invalid-document cases.
- Full scan beats every indexed arm on both capacity-one switching groups; caching is not automatically cheaper.
- Dense costs 1334 versus scan 891 on short switching/capacity-two group; sparse16 wins short stationary but sparse4 wins long stationary.
- G2 hit hard reservation limit before completing first long group; no refund or hidden rerun.
- Trusted snapshot identity does not alone establish index integrity. No security guarantee.

Finite synthetic fixtures, selected probes and abstract named-operation costs, not production conformance or timing. G1 shares classification helper, independently replaced in G2; G4 width-enumeration oracle is not a fresh standard-library decoder. Identity and index custody are trusted fixture assumptions; G3 corruption rejection uses a trusted seal, not authentication by metadata alone. No per-hit rehash/seal pricing, isolated direction comparison, 64-query workloads or all originally frozen pattern pairs. G4 changed the planned tariffs to unit named operations and separate peak index bytes; original combined Twork/Tspace tariffs not executed. G2 partial long prefix overlaps G3 and is not independent evidence. No independent review.

## Resource ledger and replay

270000/300000 named logical operations conservatively charged (50000/70000/30000/120000 precharges), no refund; 30000 unspent. Instrumented 44978+70000+12521+56422=183921 including partial failed work. Logical evidence below 8 MiB as recorded in checkpoints; no measured heap. No new experiment in final wake.

Previous actual commands: G1 python g1.py; G2 python g2.py; G3 python g3.py (stdout redirected as in checkpoint files); G4 same frozen g4 function executed in available JS runtime, Node replay command node g4.cjs not itself executed. See accepted checkpoint files for precise paths, output digests and count definitions. G2 budget stop and 44 partial long rows retained, not counted as independent long coverage. G4 rows retained. Final wake integrates accepted checkpoints only; no replay or additional experiment.

## Changed belief and stopping decision

Validation and observation are separate obligations: coordinate boundary, whole-document validity, identity and index integrity need distinct evidence. Retaining enough validated representations, rather than indexing alone, determines whether amortization survives switching.

Close with partial scope: packet's bounded success witnesses obtained, but remaining 30000 does not safely cover the remaining matched horizon/direction/pattern/rehash matrix under prior precharge rules. No fresh reservation or experiment; preserve omissions. Future separately admitted work should isolate direction and retention and price authenticated revalidation; do not extrapolate.

Source: RFC 3629 sections 3–4, 10 https://www.rfc-editor.org/rfc/rfc3629.html. Separate review remains outstanding.
