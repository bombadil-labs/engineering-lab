# NOTARY — authenticated proof-node retention

Task NOTARY-append-proof-cache; attempt E2-NOTARY-r782-20261222; generation 1; E2 and RFC 9162 authors. Target aeb2a8b844f7e6c5fc5ce30fa5415643610678d6. Accepted claim r783; G1/G2/G3 accepted r787/r791/r793. Final read r794 at 77f2e9a881b7a70ebc39e95378cdb7e9e048b13b; home 4580f74c2db4a830538eafd93ae7acf6caea122b; Dispatch 4963e509fd312c00920d713506318c6107115c98. All 196 E2 lane command blobs match canonical receipts. Original attempt retained, no fresh-context claim. Actual execution routing unknown.

## Result and stopping decision
On two synthetic fixtures and six tree sizes, 12/12 recursive/stack root comparisons and 98/98 indexed inclusions agree. G2 validates 10 honest append transitions, rejects 60 altered consistency proofs and 81 invalid inclusion controls, accepts 10 mixed cached/fresh paths and returns unknown for 10 missing-node controls. G3 compares incremental mirror, individual proofs and two proof-cache request granularities: 480/480 correct queries, 20 rejected invalid controls and 10 unknowns. Cache beats individual proofs under both tariffs in both workloads but beats mirror only in compute-priced stationary service. No universal savings; mirror wins both traffic cases and switching compute. Revalidation hashes are not saved by proof-node reuse.

The finite falsifier (invalid acceptance or no savings under either tariff) did not trigger; this does not establish security or broad economic superiority. The frozen groups are complete. Leave independent review to the review role. No new experiment was run in this final wake.

## Cost comparison (per fixture)

| Workload | Arm | Traffic tariff | Compute tariff | Retained bytes |
|---|---|---:|---:|---:|
| stationary | mirror | 1311.5625 | 6156.25 | 281 |
| stationary | individual | 3607.5625 | 6291.25 | 41 |
| stationary | cache_batch | 2720.5625 | 5467.25 | 377 |
| stationary | cache_node | 3168.5625 | 5495.25 | 377 |
| switching | mirror | 1383.5625 | 6228.25 | 281 |
| switching | individual | 10993.5625 | 19245.25 | 41 |
| switching | cache_batch | 7606.5625 | 16065.25 | 1145 |
| switching | cache_node | 9078.5625 | 16157.25 | 1145 |

Traffic = bytes + 64 requests + 8 client hashes + other client operations + server reads + peak retained/16. Compute = bytes + 4 requests + 64 client hashes + other client operations + server reads + peak retained/4. Common server preparation 92 hashes per fixture and trusted head supply excluded equally; invalid/missing controls separately counted. Compare G3 exact counters, not rounded table values. Each arm serves identical queries; mirror fetches append suffix, verifies root against retained prefix; cache admits new nodes only after valid inclusion and allows cross-head reuse only after successful consistency. The current head and complete root reconstruction remain required for proof arms.

## Counterevidence and limitations
- Mirror beats both cache variants under both traffic workloads and switching compute; cache only beats mirror under stationary compute.
- Cache retains 377 stationary or 1145 switching bytes versus mirror 281 at these tiny leaf sizes.
- Cache and individual proof arms incur identical client hash counts for the same workload; lookup, binding and request overhead remain.
- Six changed-range stale-hash substitutions rejected; missing evidence produces unknown, not nonmembership.
- Repeated leaf values do not certify unique event identity; head authenticity not established by inclusion.

Finite synthetic 4,5,7,8,9,16-leaf heads; two equal-length seven-byte fixtures, fixed query sequences and one horizon. Trusted fixture heads; no signatures, real logs, CT endpoint conformance, global absence proof, malicious parser, cryptographic guarantee, measured memory/runtime, adaptive mirror or eviction. G3 uses implicit single-log session binding; G2 exercises explicit binding. Mirror assumes local verified prefix integrity. Tariffs are illustrative; logical framing/metadata and shared server tree preparation are modeled separately; named counters omit interpreter primitives. G2/G3 raw stdout not retained verbatim; exact replay scripts, observed summaries and SHA256 digests retained. No independent review.

## Reproduction and resource ledger
Replay from the run directory: python g1.py; python g2.py > G2-ROWS.json; python g3.py > G3-ROWS.json. G1 rows retained. G2 stdout SHA256 164d4d0d0691f1b6c5c5f1358be029e85fe32d32f63d8a446d7960d2499383fd; G3 stdout SHA256 f0974afff2043805a433ecb30f9eda78963a92d30c1d6c254650713c8104e2cc. See checkpoint files for detailed rows and counters; no claim of replay during finalization. 160000/250000 named logical operations conservatively charged; 90000 remaining. G1/G2/G3 instrumented 5012/3966/11924 (20902 total), reservations 20000/40000/100000 charged in full. Logical evidence below 8 MiB; no measured heap. No paid compute or new experimental work at completion.

## What changed / next question
Authenticated interval reuse saves acquisition rather than verification. The comparison to a local mirror, not just an uncached proof service, determines whether reuse is worthwhile; switching and tiny leaves materially alter the answer. A future separately admitted investigation could sweep leaf sizes, query locality, retention caps and request framing to identify crossover surfaces; do not extend the frozen packet here. Source: RFC 9162 (December 2021), https://www.rfc-editor.org/rfc/rfc9162.html.
