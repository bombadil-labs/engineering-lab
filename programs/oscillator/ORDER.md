# How large a group of outputs must an observer compare?

**Director working result.** This note concerns exact verification cost from anonymous counts. It does not give a sensor routing plan.

An output is a tuple of sensor readings. The known tuples are distinct. We want to verify a proposed permutation of the outputs with noiseless probes, each comparing a single sensor at one input to the proposal. Assume all probes pass. Cost is the minimum number needed to rule out every other permutation. The input to the cost estimator is the number F(S) of sensors on which **all** outputs in S agree, for every nonempty subset S up to a given size. No sensor identity or other statistics are supplied.

Suppose every pair of distinct outputs agrees on at most r sensors, with r ≥ 1. The worst-case minimum order sufficient to determine exact cost, allowing arbitrary finite numbers of outputs and sensors, is

**k = 3 + floor(log₂ r).**

For example, if a pair can agree on two sensors, even the full list of pair and triple agreements can fail. Four-way counts always suffice. The construction below uses 16 outputs and eight sensors for this example. A verifier needs 16 checks in one instance and 15 in the other.

## Why this order suffices

The [upper bound](SENSORS.md#a-smaller-general-upper-bound) is a counting argument. If a smallest differing subset has size h ≥ 3, inclusion-exclusion forces at least 2^(h−3) sensor classes through a fixed pair. So the counts through order k determine all larger counts. Inverting superset sums gives the multiplicity of every reading class. For a particular output, its incident classes come from separate sensors. These classes suffice to compute the cheapest way to distinguish it from any set of remaining alternatives. The [elimination argument](SENSORS.md#why-elimination-is-exact) then gives the optimum.

## Matching construction

Take four copies of k indices. Name the copies 00, 01, 10, 11. Construct two sensor systems, one with a sensor for each even subset of the k indices, the other for each odd subset. Both have 2^(k−1) sensors. The following rules partition the outputs for each sensor.

1. Within each copy, the selected indices form one reading class. Ignore empty classes.
2. For each unselected index, pair its four copies into two new reading classes. Use the matching that flips the first copy bit for half the sensors omitting that index, and the matching that flips the second bit for the other half. This is done separately per index. Each index is omitted 2^(k−2) times in each system, an even number for k ≥ 3.
3. Give different classes within a sensor distinct readings.

The parity idea uses the same cancellation as combinatorial trades. For background on the volume bound see [On the volumes and affine types of trades](https://arxiv.org/abs/1810.02296). Here the extra requirement is to realize the classes as sensor partitions and to separate verification costs. No literature priority claim is made.

### Agreement counts

Singletons agree on every sensor by convention. A set of t distinct indices in one copy, 2 ≤ t < k, agrees on exactly 2^(k−t−1) sensors. One can flip a free index to exchange even and odd supersets. A pair across copies agrees only if the indices coincide and the copies differ in one bit. In that case it agrees on 2^(k−3) sensors. No larger set spanning copies agrees. The maximum pair overlap is therefore 2^(k−3), and the outputs are distinct. The only differing counts are for the four complete copies, each a set of size k.

### Costs

In the odd system every output has a singleton class by selecting just its index. Check one sensor at each input except the last. The cost is exactly 4k−1 since two unchecked inputs could swap.

In the even system every class has at least two outputs. Any certifying plan needs a first forced input, so at least one input requires two checks. At most one can be unchecked. Thus the cost is at least 4k.

Two checks suffice to start. In one copy, intersect the classes for two selected pairs sharing only the first index. Now any pair class touching a removed point can force its remaining point with one check. Pair classes connect all points within each copy because all two-element subsets occur. They also connect copies via the two bit flips. Root a spanning tree at the first point. Visit parents before children, using the edge to each parent to force its child. Omit the final check because only one destination remains. The cost is exactly 4k.

For any r in the stated range, set k to the proposed threshold. The construction obeys the bound since 2^(k−3) ≤ r. The indistinguishable counts through k−1 therefore establish necessity.

## Reproduction and scope

Run `python3 -m programs.oscillator.parity` from the repository root. For k=3 through 8 it compares sparse count maps, treating absent entries as zero, checks the four exceptional subsets, verifies the overlap and absence of even singleton classes, and checks concrete elimination certificates. The reported subset count includes implicit zeros. The test suite also uses the general subset optimizer for k=3 and 4 and compares dense counts directly.

The two systems can differ in sensor-specific frequency profiles. They are a lower bound for anonymous common-reading counts alone. The [12-output example](SENSORS.md) separately matches all subset entropy values at order two. A larger required order says nothing by itself about the number of stored bytes, approximate performance, or how best to encode the measurements.

For up to twelve outputs, `cost_from_counts` in [sensors.py](sensors.py) implements the upper bound end to end. Supply consistent observations indexed by nonempty frozensets of output IDs starting at zero, including zero counts. It reconstructs class multiplicities, intersects classes to force each candidate and minimizes over elimination orders. It does not infer a physical sensor assignment or validate that arbitrary input data admit one. The tests compare it with the named-sensor optimizer for the geometry twins and twenty seeded binary tables.

```sh
python3 -m programs.oscillator.parity
python3 -m unittest discover -s tests -p test_erasers.py
```

## Review scope

A separate Neon 4 agent examined the upper bound, elimination argument and matching lower bound at [9968db7](https://github.com/bombadil-labs/engineering-lab/commit/9968db7716ffbc10b9fba67a9eef5c7b7ab1b666) and found the proof valid under the stated assumptions. The director clarified class multiplicities and tree traversal afterward. This was a proof check only. It did not audit the software, establish novelty or confer formal lab admission.
