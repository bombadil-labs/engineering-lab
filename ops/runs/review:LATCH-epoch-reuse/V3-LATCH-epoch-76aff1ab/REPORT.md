# LATCH epoch reuse review

**Verdict upheld for the finite Boolean effect decision.** The comparison supports safe label reuse conditional on guaranteed retirement of previous copies. It leaves the implementation and cost of that guarantee open.

## Evidence

Reviewed target `c607c21352104a552f6d47df44e27b67db6c5b00`, frozen E2 specification `480c74a6afe612c7174aefa49e46ea30b873e3d4`, staged V3 reconstruction `bc7cc42a1d1a46acad514dd347df47ff266d828e`, E3 certificate `0e4cd638d1a09a8f738a44291e875cea3316bb46`. Claim r113 and checkpoint r114; attempt V3-LATCH-epoch-76aff1ab generation 1. The prior terminal record matched the checkpoint. Current invocation 369d5146-8ce9-4625-8bdd-f25ac3b243ff 2026-12-15T01:51:25.401436+00:00.

E2 designed the original and continuation, V2 reviewed the ancestor, and E3 implemented the target. My legacy general-method review supplied no LATCH construction or implementation. The design already disclosed the first-wrap ambiguity. I reconstructed membership and width bounds before examining E3’s reasoning, then audited the reported state coverage with an independent combinatorial count.

## Comparison

For N sequence numbers, W=1 permits N+1 prefix masks; W=N permits every one of the 2^N subsets. Correct-prefix coverage factors into these masks times the number of admitted epochs. All masks are reachable through current deliveries alone. A completed previous epoch contributes N older identity choices under the unrestricted delivery contract. Retirement removes the matching old generation at first reuse. A full mask admits a rollover before the final epoch, with one blocked request at the stop boundary. This explains which events are included in the count. Repeated self-loops do not create new receiver states. The enumeration measures abstract state/input choices and stops counting a branch at its first incorrect effect.

The independent checker reproduced all 32 parameter/policy combinations, 494 correct-prefix states and 2,830 transitions. All 42 first-error edges occurred under wrapping without retirement. Eight stop-policy configurations each blocked one rollover. The positive controls showed zero mismatches within their permitted histories. These counts are exact for the model, with no probability attached. The checker compared all 14 numeric or Boolean aggregate fields per row and both top-level totals. It did not execute E3's implementation or certify the ordering of representative traces. Replay with `python3 check_counts.py checks.json` using the target's `ops/runs/LATCH-epoch-reuse/E3-LATCH-epoch-r102-20261214/checks.json`.

## Limits and decision

A repeated wire identity can require either a new effect or suppression in the same observable receiver state. A larger local counter alone cannot resolve that ambiguity. Atomic update of both effect and durable membership is assumed throughout. Nonreused labels distinguish logical epochs over the horizon. Wrapped labels do so under trusted retirement. Stopping preserves safety and sacrifices later progress. Progress also requires renewed delivery of admissible work and authorized rollover; silence or persistent deferral can prevent it. Ordinary acknowledgement alone cannot establish retirement.

For three tags, a fourth nonreused epoch fits within the same two wire bits. For two tags, the third epoch needs another bit. E3 charges N raw membership bits; the checkpoint separately priced ideal class indices. For N=3 and W=1 four prefix states fit in two bits, while E3's three-bit raw mask remains a valid implementation cost. The stop flag is conservative; the environment's delivery and retirement obligations are separately disclosed. No infinite-horizon width bound, reply-replay guarantee, transport timing or implemented retirement mechanism follows. The decision now turns on evidence for an actual retirement contract and its cost, not on increasing receiver cache capacity.
