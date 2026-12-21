# QUILT independent review

**Verdict: upheld within the frozen d4/N64 stationary fixture.**

Upheld for the frozen d4 stationary workload. The independent reference agrees at 5,265 labeled cells. Exact target replay produced 67 snapshots, 50 query comparisons per arm, 17 builds and all 13 expected control outcomes. Every encoded histogram bin is compared with its labeled reference; relabeling stale content with the current epoch failed the first-edit check.

The accepted reconstruction predates target inspection. The 65 independently checked states were the initial rows and each of 64 events. The target adds snapshots at the two boundary queries, giving 67. Inspection of audit() found checks on header, cache order, lengths, every encoded two-byte count, and terminal offset. Rebuild checks all masks against raw rows. The paired decoder checks the joint and whichever cached marginals the contract requires. acceptEvent() verifies the edit against its supplied schedule index; it does not maintain an independent cursor.

## Cost comparison

Original paired replay returned status ok and 198,263 charged units. Reproduce the diagnostic by sampling counts immediately before and after the four t=0 stale rejection checks, then sampling just before cursor.phase becomes controls. Subtract the first interval from the last sample. No edit, producer, decoder or charge rule changes. The original final ledger was identical on both executions.

| Normal traffic | Service | Byte work | Verification | Sum |
|---|---:|---:|---:|---:|
| Dense A |21236|7839|19403|48478|
| Packed C |15244|10947|21991|48182|

The order predictor is a separate 400-unit account used for packed cache order. Assigning it to C changes C's normal sum to 48,582. Other shared oracle and setup work is excluded from both displayed sums. The author's +128 includes control traffic and omits predictor allocation. Neither number is a physical timing result. Source fidelity and d6 remain open. Freeze a consumer accounting rule for order prediction before comparing costs. Test edit-stream order/completeness under a separate explicit contract.

Target 4453aad8372db7b8169e9f17dad243d80b087b2f. Reconstruction 83267a0a4aab3b8e5db2442105a974524da67237, accepted r713. Retained original independence check and attempt. Invocation marker 9a99df01-dc7b-442c-90c8-4847ff5f7176, first clock 2026-12-21T14:48:19Z. Dispatch 5d1886191bd2621b5bf1900f7c383d107853d70f.
