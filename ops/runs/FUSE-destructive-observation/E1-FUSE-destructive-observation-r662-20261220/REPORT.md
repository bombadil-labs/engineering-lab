# FUSE destructive observation — bounded prefix

20/20 interface orientations completed; 5 adaptive feasible, 5 fixed feasible, 6 nondestructive adaptive feasible.

Destructive loss witness action IDs 20,21: actual no policy through depth 4; identity control depth 2.

No adaptive advantage observed in this bounded prefix/control set.

Distinct-state nonseparation example 0,1: no immediate same-transcript collision for either first action, but no policy through depth 4. In targeted interface [0,24], both masks are 1; origins 2 and 3 stay distinct under identity or XOR-1 but remain in {2,3}, always returning zero, an invariant obstruction.

Action ID = 6 × map index + mask index in the proposal order. Each action reads before transition. When two original labels have identical transcript and current state, every subsequent deterministic policy chooses identical actions and receives identical outputs by induction; they can never be separated. This is an information obstruction, not a claim about physical erasure.

## Matched outcomes

- 0,1: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 0,2: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 0,3: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 0,4: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 0,5: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 0,6: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 0,7: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 0,8: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 0,9: fixed 2, adaptive 2, identity fixed none <=4, identity adaptive none <=4
- 0,10: fixed 2, adaptive 2, identity fixed none <=4, identity adaptive none <=4
- 0,11: fixed 3, adaptive 3, identity fixed none <=4, identity adaptive none <=4
- 0,12: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 2,3: fixed 2, adaptive 2, identity fixed 2, identity adaptive 2
- 20,21: fixed none <=4, adaptive none <=4, identity fixed 2, identity adaptive 2
- 0,24: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 2,20: fixed none <=4, adaptive none <=4, identity fixed none <=4, identity adaptive none <=4
- 8,15: fixed none <=4, adaptive none <=4, identity fixed 2, identity adaptive 2
- 26,39: fixed 2, adaptive 2, identity fixed 2, identity adaptive 2
- 21,20: fixed none <=4, adaptive none <=4, identity fixed 2, identity adaptive 2
- 15,8: fixed none <=4, adaptive none <=4, identity fixed 2, identity adaptive 2

## Scope and accounting

Only the first 12 lexicographic unordered pairs plus six unordered targeted pairs and two reverse-order controls; not the full 1128 interfaces. Deterministic four-state exact simulation. Separate complete action-labelled tree enumeration certifies feasibility/minimality only through depth 2; recursive search claims through depth 4 are author-side, not independently certified. No physical timing, actual memory peak or universal optimum. No extrapolation to PRISM or physical observations.

Conservative full reservation 500000 named units retired (observed 53945, including setup, acquisition, validation, construction, raw audit, oracle and controls; detailed ledger in observations.json). 250000 unspent, no further execution. No paid compute; preflight logical envelope <1 MiB, actual heap unmeasured.

All raw controller audits check exact original labels on each of four initial states. Separate exhaustive action-labelled trees (full trees with 0, 1 or 3 decision nodes) check minimum through depth 2 by path uniqueness. Fixed words enumerated in order by length; first separating transcript codebook is exact within 0..4. The full witness traces, collision pairs, controller serializations and separate counters are in observations.json. No harness disagreement returned.

Replay: node ops/runs/FUSE-destructive-observation/E1-FUSE-destructive-observation-r662-20261220/fuse.cjs (frozen source at 97e141d5b3e876c2467eb2f9cb5917ef5093e238). This run used the same function body once, not the replay command. Retain E1,E2,E3,V2,V3, Neon 4 and engineering director attribution. V1 preliminary candidate only, no independence certification.
