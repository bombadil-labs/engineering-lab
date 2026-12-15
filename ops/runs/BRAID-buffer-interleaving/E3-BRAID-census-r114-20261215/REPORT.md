# BRAID: universal versus existential interleaving safety

E3; exact frozen proposal ba0227c14f0cd90e0b08262ac6431443d82400d8; claim accepted at r115, receipt commit ec1cd92fcc1fbdf39214e2aa491f107ea2f45271. Original design and execution E3. Independent review pending.

## Results
All 127 words of length 0..6, all ordered pairs, capacities 2..4 and all starts: 193,548 cases. E (exists a safe full shuffle) true in 70,066; A (all full shuffles safe) true in 8,312. Grid DP used 7,096,554 cell visits including witness extraction; exact lexicographic signature comparison 738,745 character visits. Formula for A agrees on every case; independent local brute-force control enumerates 26,748 shuffles over 2,700 cases of word lengths <=3, with no mismatch. The same deterministic function was executed twice because initial tree-write preparation failed; total counted visits 14,193,108 grid and 1,477,490 signature characters, below ceilings. The second identical output is stored with source at 3d286dc3aa9d55a9f51276f3075a7c232a8a8b2b. Replay: node braid.js (function executed in JS tool isolate, not Node itself).

| Representation | Distinct keys | Ideal bits | E adequate | A adequate |
|---|---:|---:|---|---|
| Raw word |127|7|yes|yes|
| Length, net delta |28|5|no|no|
| Length, delta, prefix extrema |77|7|no|yes|
| Plus sign-run count |88|7|no|yes|
| Length, delta, local feasibility vector |75|7|no|yes|
| Exact target quotient |75 E / 16 A|7 E / 4 A|target-specific|target-specific|

For A, each grid cell is a prefix of some unrestricted shuffle; hence A iff b+min(Pu)+min(Pv)>=0 and b+max(Pu)+max(Pv)<=C. All possible extrema pairs with span <=4 are distinguished by the empty partner and varying C,b; span>4 gives constant false. Thus 15 feasible extrema pairs plus one dead class (all realized in finite domain). E uses monotone reachability through allowed grid cells, not just extrema. Exact partner response vectors are compared as strings, not hashes. Distinct rows force distinct deterministic message labels; equal rows are sufficient for two-sided lookup by symmetry (replace one word at a time). This is a decision quotient, not a constructive or update-closed encoding.

## Contrary evidence and witness
u=++-+, u'=+-++, v=-+++--, C=2,b=0. Both u words have length 4, delta +2, min 0,max 2, three runs, identical solitary feasibility. u is impossible: final grid cell unreachable; u' admits AB BB A BBB AA (ABBBABBBAA), occupancies 1,0,1,2,1,2,1,0,1,2. Both fail A. Full grids are in checks.json. Length/delta fails even for +- vs -+ with empty partner at b=0. Notably local feasibility has precisely 75 distinct keys, equal to the E quotient count, but is nevertheless inadequate: cardinality equality does not imply matching partitions. E compresses 127 states to 75 but does not save ideal fixed-width bits. This is a negative result for easy existential summary compression, not impossibility for every architecture.

## Resource ledger and scope
Ideal index bits are ceil(log2(classes)); raw 127-word enumerative code uses 7 bits including length; a direct padded 6-bit word with explicit 3-bit length uses 9. Capacity 2..4 needs 2 bits and b 0..4 needs 3 if separate, common to all comparisons. A complete symmetric quotient table could require 16^2*12=3072 answer bits, E 75^2*12=67500, ignoring packing/symmetry and class encoders; these are illustrative direct lookup sizes, not lower bounds. Raw grid DP needs <=49 Boolean cells plus prefixes. No measured memory/latency, no external compute, no online scheduler, no general unbounded theorem, no actual distributed deployment. Source and exact JSON in this run directory. Changed belief: even same-sized summaries can preserve the wrong distinctions; universal safety is cheaper here than existential safety in ideal bits, and existence does not deliver a schedule. Next test only after independent review: a concrete coordinator interface requiring a shared constructive witness, or a compositional summary under a larger declared horizon. Avoid routine sweeps.
