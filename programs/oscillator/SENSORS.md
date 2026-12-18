# Same geometry, different cost of checking a prediction

The [matching lower bound](ORDER.md) gives the exact agreement order for every positive overlap cap.

**Engineering Lab working result.** The setup is the [two-observer audit](AUDIT.md) with more sensors. A separate agent checked the [general order proof](ORDER.md#review-scope). The 12-output example and irreversible benchmark have local checks only.

Suppose a model assigns twelve packages to twelve destinations, each used once. A verifier can check one destination attribute for one package at a time. The question is how many successful checks certify the whole assignment. A known table lists each destination's attributes. We count checks on the all-pass path, with exact readings and no routing costs.

There are two tables for which the following data agree.

- For every subset of attributes, projecting the twelve destinations onto those attributes gives the same **sorted frequency counts**. All corresponding Shannon entropies agree for a uniform destination. The actual labeled joint distributions can differ.
- For every pair of destinations i,j, exactly the same number of attributes agree. This is equality of the full indexed Gram matrix K of concatenated one-hot readings. It also implies equal pairwise Hamming distances.

One table needs **12 checks**. The other needs **11**. Any method receiving only K, even together with the frequency profiles, must give the same answer distribution on both inputs. Such a method cannot always recover the exact minimum. The obstruction is in pooling, before a spectral or oscillator solver runs. An encoder retaining sensor identities has access to information absent from K.

## Hand-checkable witness

Each four-digit string is four separate categorical readings. Digits have meaning only within a column of a given table. Inputs are named by their proposed destinations.

| Input | Left | Right |
| ---: | :---: | :---: |
| 0 | 2002 | 2300 |
| 1 | 3020 | 3020 |
| 2 | 0034 | 4004 |
| 3 | 4200 | 0230 |
| 4 | 0403 | 0402 |
| 5 | 0340 | 0043 |
| 6 | 4112 | 2131 |
| 7 | 2121 | 3311 |
| 8 | 1135 | 4115 |
| 9 | 3211 | 1221 |
| 10 | 1513 | 1152 |
| 11 | 1351 | 1513 |

The first column has multiplicities 3,3,2,2,2 on each side. Each other column has 3,3,2,2,1,1. Any two columns identify every destination. Within each half of six inputs, the pairs that agree once are the edges of a complete graph except for three missing pairs (0,5), (1,4), (2,3), translated by six in the second half. Across halves, the agreeing pairs are (i,i+6) for i from 0 through 5 and (0,7), (1,9), (3,6). Every other distinct pair disagrees on all four columns.

The construction labels six positions by the edges 01,02,03,12,13,23 of a tetrahedron. Grouping by the four vertex stars or by the four triangular faces preserves which pairs meet. Two copies and the cross-pairs above let us rearrange the groups while matching all frequency profiles.

To verify the costs, remove an input whenever its checked digits uniquely identify its proposed destination among those remaining. Write i/k for checking input i with sensor k, indexed from zero. The last destination is free.

- Right has the sequence 2/3, 4/1, 0/2, 5/2, 1/1, 3/0, 6/0, 7/0, 8/0, 9/1, 10/1. No plan can leave two inputs wholly unchecked, since they could swap.
- Left can check both sensors 0 and 1 at input 0, then use 2/3, 1/1, 4/1, 3/2, 5/0, 6/0, 7/0, 8/1, 9/0, 10/1. To see why an extra check is essential, restrict attention to **0,1,3,6,7,9**. On every sensor each reading there occurs at least twice inside this set. No first member can be forced using only one check. At least one input needs two, and at most one can get zero.

The gap scales. Take r disjoint copies, including the copy ID in each sensor reading. Frequencies and K still agree across the two systems. Each copy on the left needs its own double check. Only one input globally can be free. Following the orders above with an extra single check on each local last input except the final one attains the bounds. Costs are 13r−1 and 12r−1. This family increases the alphabet sizes.

## Why elimination is exact

Draw an arc i → j for each *other* destination j consistent with the checks at i. A directed cycle is a passing reassignment. Conversely every nonidentity passing permutation includes such a cycle. Hence a certificate has an acyclic graph and a sink, an input whose proposed destination is forced. Delete it and repeat. This justifies the lower bound above and an exact algorithm.

For a remaining set S, minimize over i in S the cost of distinguishing i from S without i, plus the optimum on S without i. The verified order gives a static list of checks because it assumes all checks pass. [sensors.py](sensors.py) exhausts all subsets and outputs a witness checked separately. It caps the exponential search at 18 outputs and six sensors.

## Connection to Latin squares

A smaller description gives an entropy example without requiring equal K. Use a full m by m table with row, column and Latin-square symbol sensors. Any two readings identify the cell. On a uniform cell, every single reading has entropy log₂ m and every pair and the triple have entropy 2 log₂ m.

The verification cost is **m² − 1 + b**, where b is the minimum number of initially marked cells that let us mark the whole square by repeatedly filling the last unmarked cell on a row, column or symbol class. This is the cell version of lazy burning in Bonato, Jones, Marbach and Mishura, [How to burn a Latin square](https://arxiv.org/pdf/2407.20370) (Corollary 9 and Theorem 19). Credit for the combinatorial group result belongs to those authors.

To translate, pay two checks for each initial cell. Every later forced cell costs one, except the last, which is free. Conversely, move all double checks in any optimal elimination order to the front. This can only shrink candidate sets for later single checks. All remaining cells can then be filled by the rule, including the final cell. This proves the equality.

For a finite group table with minimum generating set size d the paper gives b = m² − 3m + 2 + d. At order four, addition modulo four has d=1 and two-bit XOR has d=2. The exact solver gives 22 and 23 checks. The respective tables contain four and twelve two-symbol rectangles, so the arrangement of readings still differs.

## Replay

Run `python3 -m programs.oscillator.sensors` from the repository root. It checks both pairs of frequency profiles, the equality of all 144 indexed Gram entries for the twins and each proposed elimination order. Run `python3 -m unittest discover -s tests -p test_erasers.py` for the sparse-support checks and the six-input obstruction.

The cost comparison assumes a known output codebook, a trusted bijection and individual exact attribute checks. It does not bound unrestricted questions, noisy channels, inference under arbitrary priors, or learning a codebook. A next engineering test is to retain a small amount of sensor identity alongside the pooled graph and ask which audit decisions become recoverable.

## Repair by anonymous triples

Here is a sharp order threshold for this cost in a restricted family. Assume at least two sensors, and at most one common reading for any distinct pair of destinations. In addition to K, retain one hyperedge for each triple agreeing on a common sensor. No sensor name is attached.

For each agreeing pair i,j, its shared sensor is unique. Its complete reading class is precisely i,j plus every k forming a recorded triple with them. Deduplicate these sets. Each remaining sensor at i, up to the diagonal count K[i,i], contributes a singleton. Duplicate singletons can be ignored. In the twins, 0,1,2 agree on a single sensor on the left. On the right all three pair agreements still exist, but come from different sensors.

Now an input costs one if some class through it intersects the remaining destinations only there. Otherwise it costs two, since any two sensors separate every pair. The last input costs zero. Taking an available single first is safe. Move it forward in an optimal order, since removing a destination cannot invalidate later checks. If the single was previously last, its extra unit is offset by making the former penultimate input free. When no single is available, search over double checks.

Thus order three suffices, and the twins show that order two can fail. This statement concerns **anonymous common-reading data**. It does not assert that every triple is necessary or that all pair representations fail. Keeping the sensor names on pair agreements also suffices. The recovered cost alone cannot tell a verifier which physical sensor to ask. The solver assumes mutually consistent inputs and rejects pairs with multiple shared readings.

### Extension when overlaps are larger

For any nonempty set S let F(S) count sensors constant on S. Suppose every distinct pair shares at most r sensors. Knowing F through order r+2 suffices for the exact cost. For any larger S start with two of its elements. For every sensor common to the pair but nonconstant on S, add one element of S that breaks the agreement. The resulting subset has at most r+2 elements and exactly the same common sensors as S. Consequently F(S) equals the minimum F over its subsets of size r+2.

Recover the multiset of reading classes by descending size. For each S subtract from F(S) the already recovered multiplicities of strict supersets. For any input, all classes containing it belong to distinct sensors, counting multiplicities. To force that input, choose the fewest such classes whose intersection with the remaining destinations is the input alone. This step needs no names because costs add separately per input. Apply the original elimination recurrence. This is a sufficiency bound, with no tightness claim beyond r=1. The specialized solver handles r=1.

### A smaller general upper bound

For r ≥ 1 one can replace r+2 by **3 + floor(log₂ r)**. To see this, suppose two systems differ somewhere and take a smallest differing set S, of size k ≥ 3. Write δ for their nonzero difference in F(S). For each nonempty T ⊆ S count the classes whose intersection with S is exactly T. Inclusion-exclusion gives a difference of (−1)^(k−|T|) δ, since all proper-subset F values agree. Count classes with multiplicity, once for each sensor producing the class. Fix a pair P in S and write c(T) for the first system’s exact-intersection count. Each sensor constant on P contributes to exactly one such category containing P. Thus ∑_{P ⊆ T ⊆ S} c(T) = F(P) ≤ r. Of the supersets T of this pair, exactly 2^(k−3) have positive difference. These disjoint categories force at least that many classes containing the pair in the first system. Hence r ≥ 2^(k−3). This rules out a first difference above the stated order.

There is also a constructive version. Compute missing counts in increasing order of set size. The unknown F(S) enters each exact-intersection count with coefficient +1 or −1. Each value must be an integer between zero and the smallest pair count on S. Test these candidates for nonnegative exact-intersection counts. Consistent data admit one, and the argument above excludes two for such large sets. [sensors.py](sensors.py) implements this small-instance reconstruction. Runtime still grows exponentially in the number of destinations.
