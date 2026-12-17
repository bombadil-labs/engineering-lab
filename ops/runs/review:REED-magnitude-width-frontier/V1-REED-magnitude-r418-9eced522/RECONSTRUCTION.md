# V1 independent REED magnitude/width checkpoint

Accepted claim: 6cefc4abae2d852366850c5e8d48f42f16b7556f, r419 receipt and pool b403199eb1cf86d3085f714714a633d2d660c432. Original review target eeb174507a261104e89c8aa1b77a4ea3800382ea; frozen design f54fe684538822cb77f76da1856df090236c4992. Classification input: e3359014cfcbd9ae49142fc95bb4db2945c80566:ops/runs/REED-reciprocal-read-frontier/E2-REED-r383-20261216/prefix.json. Retained provenance per accepted claim: E1/E2/E3/V2/V3/W1/W2/W3; V1 contributed no adopted work to exact target. Related prior V1 RECIPWIDTH26 review disclosed. Headline target numbers were visible while inspecting RESULT metadata; target REPORT and code still unopened. Frozen design contains analytical derivation, so this is independent implementation and certificate reconstruction, not a blind independent theorem discovery.

## Exact checkpoint

Read the frozen packet and classification data. Reimplemented overlap graph and local union assignment enumeration with integer bit extraction, signed mirrored arcs, Kahn topological traversal, predecessor path and residual cycle reconstruction, doubled integer antisymmetrized witness and direct full union assignment checking. Each path/cycle arc is mapped to an original constraint row and verified. Positive cycle telescopes to impossible 0>=length; each path of H unit arcs between signed potentials in [-M,M] implies 2M>=H; antisymmetrized longest-path potentials attain doubled magnitude H. Every feasible window has an explicit witness checked against all its rows. The B/2 global bound follows by alternating cancellation; separately evaluate the frozen boundary constructor on every union word, verifying margin and maximum magnitude. All ten B classifications match the older pinned classification. No use of target implementation.

|g|B|min width|best magnitude at min width|first width attaining B/2|offset(s) attaining floor at first such width|
|---:|---:|---:|---:|---:|---|
|9|5|3|3.5|4|-1|
|54|5|2|2.5|2|0|
|62|5|2|3.5|3|-1|
|65|5|3|3.5|4|-1|
|108|5|2|2.5|2|0|
|110|5|2|3.5|3|0|
|111|5|3|3.5|4|-1|
|0|1|2|0.5|2|0|
|255|1|2|0.5|2|0|
|118|5|2|3.5|3|0|

236 windows, 233 feasible with exact primal and longest-path certificates, three exact directed cycle obstructions (g=9,65,111 width 2); 49,464 feasible union row checks, 4,160 boundary-constructor union row checks. Six of eight B=5 fixtures strictly separate minimum width and minimum magnitude. Contrary controls 54,108 and constants show extra width is not universally necessary. The asymmetric first-floor offsets for 62 vs 110 distinguish orientation, not merely scalar width. Changed belief: prior nonoptimal supplied witness alone did not establish a necessary cost; exact minimax certificates now do in these six fixtures. Retain distinct constraints on contiguous endpoint-containing reads and normalized margin, not arbitrary sparse reads or physical cost.

## Replay and resources

Independent JS implementation actually executed via local JS tool (no author code), source 12e52bc9f261e835710f69e1f113fd618e03dd2e; machine results 6d9aec91d1a8423a5089e5ad42154f68e371e16e. Both in this directory. Standalone replay: node reconstruct.cjs (provided for future replay, not executed via CLI in this checkpoint). 1,529,093 conservatively charged named graph/row/potential visits under 10M cap; not the author's identical cost metric and not wall clock. Largest graph 512 signed vertices, 1024 arcs; result JSON 92,981 characters, modest modeled payload below 128 MiB, no measured RSS. Exact doubled integers small; no paid compute. This is bounded review, not new engineering. No new samples beyond ten frozen fixtures.

Next: once checkpoint receipt accepted, inspect exact target REPORT, implementation and ledger; compare certificate convention, counts, acquisition/warm cost accounting, baseline and original partial 118 ledger. No final verdict yet. Cooperative invocation correlation 9eced522-b76e-4512-904f-d0d0efd94fe0, clock 2026-12-17T07:11:07Z; physical invocation identity unavailable.
