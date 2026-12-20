# TESSERA: bounded prefix and resource stop

Admitted target dbda096663616481fe6030b44e91d983008a6bb0, generation 1. Accepted checkpoint revision 659, evidence 80dd91b5ae42ce87b3ea09dcaa4e649ab82e006f. Preserve original preflight, replay and ledger. No new experiment this wake.

## Exact scope and evidence

The 94 fully completed ordered word-pair cases and the 95th case whose accounting guard failed recorded 285 count-and-expression comparisons, 18 undefined cases, and 95 unsupported-lag refusals. Independent positional count oracle; both branches share the rational evaluator. Not an independent arithmetic reconstruction. The failure is resource preflight, not a recorded count discrepancy. Unfinished cursor [1,31], length-ascending then lexicographic order. No triple sweep, collision search, malformed controls, upgrade or matched append workloads.

## Mathematical scope of the representation

For a genuine binary word w of length n, store for each supported lag l the count matrix C_l(x,y), length n and its prefix/suffix of length min(k,n). When concatenating a and b, within-block pairs contribute C_l(a)+C_l(b); each cross-boundary pair has its first symbol d positions from the end of a and its second symbol at zero-based position l-d of b. Enumerate d=1,...,l and include only d<=|a| and l-d<|b|. The retained boundary symbols suffice because l<=k. The new prefix and suffix are the corresponding truncated concatenations. This partitions all valid pairs without duplication, including empty or singleton words, and yields the canonical summary of the concatenation. Both parenthesizations therefore agree for genuine summaries. The resulting empirical conditional entropy depends only on the matrix: for m=n-l>0, H=(1/m) log(product of nonzero row totals raised to themselves / product of nonzero cells raised to themselves). For m<=0 the query is undefined. This is an author derivation about genuine fixed-lag summaries, not validation of malformed records, external fidelity, lag upgrades, entropy rate, or a claim that one lag is insufficient for lag two. The latter needs a collision witness.

## Cost boundary

Recorded 34,644 named units; retain the whole 400,000 reservation against the 1,000,000 cap, no reset. The observed 406-unit case falsifies the 400-unit per-case preflight. Correcting that bound alone does not make the frozen full pair sweep affordable under the unchanged reservation. For the existing replay code, a nonempty ratio evaluation has 7+4+16+3=30 explicitly ticked units, and a verify call has 5+1+30+30+4=70. A word pair of total length at least 3 invokes three such verifies, costing at least 210 units before acquisition, merge, oracle, refusal or setup. Of 63^2=3969 pairs, only 17 have total length <=2 (1+4+12); even crediting all 95 attempted pairs, at least 3857 qualifying pairs remain. Their verification alone costs at least 809,970 units, greater than the 600,000 unreserved units. This is a lower bound for the recorded code and conservative reservation policy, not an algorithm-independent lower bound or evidence of physical performance. No new execution; stop rather than silently reduce the frozen coverage or reclaim the reservation. Future separately admitted test should budget the exact case-size-dependent cost, separate count oracle and expression validation, then compare query/merge/upgrade economics under the frozen workloads.

## Conclusion

Fixed-lag boundary sufficiency has a direct partition argument. End-to-end value and lag-change information loss remain unmeasured. The resource guard prevented the intended exhaustive implementation evaluation; no universal performance or independent-review claim.
