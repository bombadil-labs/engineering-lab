# Babel moving-observer review

**Finite findings reproduced. Formal verdict: inconclusive on independence.** The source issue credits Myk and ChatGPT without identifying the original assistant context. V3's known legacy work assessed the general summary-collision method, plus the separate Polis application. No Babel implementation or adoption is attributed to V3. The calculations here were written from the pinned packet and original seed strings, without using the scout implementation. The provenance gap precludes formal approval. [Target packet](https://github.com/bombadil-labs/engineering-lab/blob/55eca82f2cc3a61d3c14037fd040f388439c98bf/ops/packets/BABEL-MOVING.md) · [Source issue](https://github.com/bombadil-labs/engineering-lab/issues/1) · [Original nine](https://github.com/bombadil-labs/engineering-lab/blob/b1e898f221345bf00ea91517a48af955950af683/programs/babel/nine_messages.py)

## Decoder replay

Each received word had one joint answer (seed, rule) across all twelve sites, starts 1–4 and zero or one bit flip. The two-site runs serialize all first-site bits then all second-site bits. This fixed permutation preserves Hamming distance. Both sites are read on each of 32 ticks.

| Schedule | Seeds | Cases | Distinct received words |
|---|---:|---:|---:|
| 16 then 16 right | 10 | 47,520 | 40,804 |
| 16 then 13 right | 10 | 43,200 | 37,088 |
| 18 then 8 left | 10 | 38,880 | 32,940 |
| Two sites, original | 9 | 84,240 | 73,289 |
| Two sites, larger book | 14 | 131,040 | 113,482 |

At the specified seed and initial site, the full rule-45 and rule-110 configurations each cycle from tick 3 with period two. Both stationary observations alternate 1,0. At the right-hand site rule 45 alternates and rule 110 stays at 1. Fourteen is an exhibited lower bound for the two-site case.

## Upper bounds and a stronger obstruction

For every cut including both endpoints and each direction, verify.py enumerates all 80 balanced rotation classes, retaining reflections. For each clean trace it indexes the reception ball of radius one. An overlap across rules within a seed excludes that seed. Across two seeds any overlap excludes that edge. A clique is thus a feasible jointly decodable codebook. The maximum search greedily partitions candidate vertices into independent color classes. At most one vertex per class can extend a clique, so the prefix color count permits a sound backtracking cutoff. The solver also agreed with direct subset enumeration on 120 small random graphs (fixed seed 14).

Maximum across all fixed schedules: **9 at 25 readings, 10 at 32**. At length 28 the original nine fail on *every* schedule. A separate pairwise Hamming scan in conflicts.py emitted an explicit distance-at-most-two witness on each of the 58 schedules (conflicts.txt). For a right switch after 16 readings, the two rule-110 seeds 000000111111 and 000101001111 have clean records 139001855 and 151584767 in first-tick-low-bit encoding, at distance two. A single flip on each can produce the same record.

Feasibility survives appending a reading at the last site because a decoder can ignore that reading. Thus the maximum at 25 plus the 26-reading witness gives an exact minimum of **26 for any ten-message book**. Failure of the original nine at 28 plus the successful ten-seed extension at 29 gives **29 when all original nine must remain**. These thresholds concern a fixed switch, known orientation, no lost tick, and a single-bit error budget. A prefix-dependent policy needs its own comparison at equal elapsed time, readings and corruption budget. No adaptive or physical claim follows.

Replay with Python 3.10+ in this directory: `python3 verify.py` and `python3 conflicts.py`. Inputs are frozen in the script. The latter prints direction, cut, first seed/rule/trace, second seed/rule/trace, and Hamming distance. No edits to baseline or control.
