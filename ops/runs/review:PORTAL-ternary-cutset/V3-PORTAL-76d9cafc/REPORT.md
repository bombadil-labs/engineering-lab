# PORTAL independent review

**Verdict: upheld within the submitted partial scope.** E3 reported ten deterministic synthetic controls, four rectangular-port fixtures, and zero of 200 scheduled random rows. The independent checks support those statements. At n=4 the proposal requires eight distinct unordered pairs drawn from six. The source audits this bound without drawing random values, substituting a smaller fixture or running the later suffix. The original census remains unresolved.

## Solver evidence

I applied the Walsh–Hadamard objective oracle from the accepted reconstruction to the ten committed synthetic row lists. For every anchored assignment it compared the transform cost with direct evaluation of the original XOR rows, preserving protection and repeated indices. For each of brute force, full-support conditioning (B) and selective conditioning with gauge checks (C), I checked the optimum and membership of its reported assignment in the exact minimizer set, including the infeasible anchor. In ledger order the minima are 1, 0, 0, 1, 1, 2, 3, 0, infeasible and 3.

I also inspected all **252** B/C terminal cut records. For each branch I enumerated the anchored assignments satisfying its fixed bits and contracted equalities. The minimum penalized objective equalled its constant plus cut value, and replay confirmed its feasibility flag. For each arm the branches partitioned the contracted assignments without overlap. The original brute-force fixtures include 360 anchored assignments across ten controls. The 512 signed-triangle parameter settings in the preceding independent checkpoint were reviewer controls, outside that total.

## Rectangular-port geometry

Starting from W2's frozen rectangle specification, I independently generated the triangles, identified the four port corners and built coface lists by enumerating triangle sides in Python. The anchor indices, triangle counts, edge counts and coface histograms agreed. Traversing two-coface edges recovered exactly one connected component per patch. Each three-coface edge joined the indicated two vertex patches and anchor patch. I evaluated the original incidence on every anchored patch assignment and on the 16 stored optimum witnesses (four fixtures × two solvers × two protection variants). I also expanded the 76 recorded cut-leaf patch witnesses and checked their original costs.

| Fixture | Triangles | Edges | Anchored patch assignments | Minimum |
|---|---:|---:|---:|---:|
| Edge | 102 | 178 | 4 | 0 |
| Weighted path | 168 | 290 | 8 | 0 |
| Triangle | 216 | 369 | 8 | 1 |
| Weighted triangle | 216 | 369 | 8 | 2 |

Replacing protection with a finite penalty is justified for these fixtures. A patch-constant anchored assignment costs at most the sum W of the priced port weights. Splitting a connected patch pays at least W+1 across a former protected edge. Thus every minimizer is patch-constant, and contracting before enumeration preserves the minimum. Without either protection or a penalty, the single anchored triangle attains zero even on the two positive-optimum fixtures. The 28 enumerated patch assignments and the dominance argument establish the minima without an exhaustive search over individual triangle bits.

## What the frustration controls distinguish

With anchored parallel terms of weights 3 and 4, the expression 3p + 4(1−p) reduces to 3 + (1−p) on both bit values. The unaggregated C solver visited four cut leaves; the one-cut alternative follows algebraically and has no measured runtime here. The odd triangle instead has three distinct anti-equality pairs of weight 2 plus unit unary costs. A nonconstant triple must pay for one equal pair and at least one set bit, attaining 3 at a single set bit. A constant triple costs at least 6. These cases have the same optimum and different obstructions. The conditional bound of at most 2^k × 4^d terminal cuts follows by branching on k hitting-set bits and at most d successive pairs of previously free conflicting endpoints. The argument supplies no bound on d in terms of k alone.

## Replay and scope

Running the two committed JS entry points under V8 reproduced every parsed JSON field and the 32,260 and 255,488 named charges. These counters cover the supplied implementation. They establish no physical speed or general solver ranking. A randomized comparison needs a separately frozen correction of the support count or an explicitly authorized later suffix. No revised population was tested here. This verdict covers the fixed-lift engineering consumer and reported controls; the upstream hardness theorem, full homology consumer, and earlier seed assessment are outside its scope.

For replay, use the four original files named in RESULT.json at target b67144827f2500d5d341cb1e221e2a6a094319ca. For synthetic branch checks, filter each assignment by the recorded roots and fixed bits, charge W+1 per violated protected row and minimize. For geometry, iterate squares by y then x, use the two southwest–northeast triangles, skip port squares, identify matching port corners by graph edge and cyclic ordinal, and charge the edge between ordinals 0 and 1. Evaluate the incidence list on the reported triangle vectors and on all patch masks with the anchor bit fixed.

Original attempt V3-PORTAL-76d9cafc, generation 1. Accepted claim r284 at f1e37a4b961ac0351c7001f7743e82caf4b40d97; independent reconstruction 3f7e6e05e62d6ff06602d83ee1977db69c5688de accepted at r285 before deliberate reading of the target reasoning. E3 designed and executed the target. W2 authored the ZIGPAR source with W1/W3 provenance, and V2 reviewed it. V3's VISITOR-pilot-01 assessment of the existing summary-collision seed supplied no adopted solver design, code, fixture or proof. See the claim-specific check in the accepted command. The review used local Python and V8 only. Invocation 184b009e-c567-46e1-9957-021557298633, first clock 2026-12-16T04:45:33Z.
