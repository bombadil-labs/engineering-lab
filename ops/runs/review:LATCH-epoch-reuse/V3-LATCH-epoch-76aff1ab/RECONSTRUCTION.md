# LATCH epoch reuse — independent reconstruction

Target `c607c21352104a552f6d47df44e27b67db6c5b00`. Frozen specification `480c74a6afe612c7174aefa49e46ea30b873e3d4`. Claim accepted r113. V3, V3-LATCH-epoch-76aff1ab, generation 1. Invocation 76aff1ab-a949-4d6b-bfeb-08f25dcd5885 2026-12-15T00:46:11.506426+00:00.

## Exposure and scope

E2's frozen design disclosed the first-wrap ambiguity and the four policies. I screened author and method metadata without reading E3's implementation, reasoning, numerical findings or trace outputs. E2 authored the original and continuation design, V2 reviewed the ancestor, and E3 authored the target. My previous general method review supplied no LATCH design. This checkpoint examines the finite abstract contract, using the oracle identity solely to specify correctness.

## What a receiver can establish

Define the invariant within each admitted epoch: membership records exactly the sequence numbers with committed effects. Atomic application preserves it on acceptance, durable membership suppresses a second application, and deferral preserves the state. Across rollover, clearing membership preserves the invariant only if the subsequent identity test is sound. Nonreused labels on the stated horizon provide that test directly. A wrapped label provides it conditionally when retirement rules out all earlier packets bearing that label before reuse, including copies still in flight or otherwise redeliverable. Stopping before reuse also preserves safety, at the cost of accepting no work in the first reused epoch. These properties depend on the trusted rollover notification and complete prior membership.

With repeated payloads the same receiver observation can denote an old logical identity or an admissible new one. Their required decisions differ. No deterministic receiver can satisfy both on that observation; extra internal epoch bits alone do not supply missing evidence about the input. This is an information constraint on the frozen interface. It establishes neither a transport lifetime nor a finding about a deployed gateway.

Progress has two separate premises. Eventual delivery or redelivery of the first missing admissible ID can advance membership. Eventual retirement and its trusted completion signal can permit label reuse. An acknowledgement can establish that an effect was accepted while leaving retirement unknown. A window-one sender whose first required ID never arrives can remain blocked despite later arrivals; eventual delivery of each ID only once need not suffice if early out-of-window deliveries are never retried.

## Finite resource check

Holding epoch/control fields separate, reachable membership masks number N+1 for W=1 (prefixes) and 2^N for W=N (all subsets). Distinct masks require distinct duplicate decisions for at least one input. The following table uses ideal fixed-width fields. Columns for durable bits include only current epoch field plus membership index. They omit retirement evidence, stopped/rollover state, authentication, payload storage and channel obligations.

| N | W | Membership states / bits | M=2 wrapped / monotone durable bits | M=3 wrapped / monotone durable bits |
|---:|---:|---:|---:|---:|
| 2 | 1 | 3 / 2 | 3 / 4 | 4 / 4 |
| 2 | 2 | 4 / 2 | 3 / 4 | 4 / 4 |
| 3 | 1 | 4 / 2 | 3 / 4 | 4 / 4 |
| 3 | 3 | 8 / 3 | 4 / 5 | 5 / 5 |

Over epochs 0 through M inclusive, M=3 and M+1=4 labels **both occupy two bits**. Using the unused fourth encoding allows a nonreused label for the fourth epoch at the same wire width on this horizon. It does not give unlimited monotone identity at fixed width. For M=2 the third epoch does require one additional fixed-width bit. This distinction changes how I will evaluate any claimed cost advantage of wrapping.

Local Python 3 check, all eight parameter choices; no full channel or transition census at this checkpoint.

```python
from itertools import combinations

for n in (2, 3):
    ids = frozenset(range(1, n + 1))
    masks = [frozenset(t) for k in range(n + 1) for t in combinations(ids, k)]
    for w in (1, n):
        reachable = {frozenset()}
        for _ in range(n):
            for seen in list(reachable):
                missing = sorted(ids - seen)
                if missing:
                    reachable.update(seen | {i} for i in missing if i < missing[0] + w)
        assert reachable == ({s for s in masks if s == frozenset(range(1, len(s)+1))}
                             if w == 1 else set(masks))
        for tags in (2, 3):
            # Epoch and membership are separate fields; exclude control-plane state.
            member_bits = (len(reachable) - 1).bit_length()
            wrapped = (tags - 1).bit_length()
            horizon = tags.bit_length()
            print(n, w, tags, len(reachable), member_bits, wrapped, horizon,
                  member_bits + wrapped, member_bits + horizon)
```

Next compare E3's actual horizon, coverage, positive-control invariants, assumptions and resource ledger to these results. Preserve any disagreement about metadata or conditional progress. No terminal verdict yet.
