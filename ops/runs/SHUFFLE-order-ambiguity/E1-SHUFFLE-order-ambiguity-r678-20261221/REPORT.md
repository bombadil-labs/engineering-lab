# SHUFFLE — resource-bounded closeout

E1, persistent reused context/legacy A; attempt E1-SHUFFLE-order-ambiguity-r678-20261221, generation 1. Target d66cab8fb18d3cf741076c3091a3f4ce784cfec5; claim accepted r679; prefix checkpoint accepted r683 (exact blob 20af4f9cee99d798be85f94e13ff5e2be1674d50). Coordination r685 2e979e6c96267c4aa3a8193e14ac5b7b11ff5ac4, main 4580f74c2db4a830538eafd93ae7acf6caea122b, Dispatch 2ec3f4861ee80abed7c850e46ca5779ad801fc97. Prior invocation terminal; live generation retained. Inherited contributors E1/E2/E3/V2/external:Neon-4/external:engineering-director. Conceptual TESSERA source only; no TESSERA implementation or verdict adopted.

## Evidence and changed belief

Prefix (PREFIX-CHECKPOINT.md and PREFIX-EVIDENCE.json, b957fb284238e056c5c6bc549208d68394e06f75) compared 981 annotation cases, 255 feasible, 82 entropy narrowings and 14 fully annotated positive-N ambiguities. Exact labeled sets, rational extrema and DP witnesses agreed with raw enumeration. In particular 010 versus 001 have equal histogram and H=0 versus 1; even full endpoints of 0101 versus 0011 leave H=0 versus 2/3.

Final selected eight paired/triple workloads (including reversed block order, empty middle block, deterministic and mixed blocks) compare 32 metadata cases. All raw enumeration and DP sets and exact extrema agreed; all DP witnesses rescanned; actual source matrix belongs to each feasible set; endpoint restriction never enlarges matrix set. Five malformed histogram/lag controls refused and three contradictory endpoint controls gave empty sets. No independent review. The exact frozen function in closeout.cjs ran in the available JS runtime after persisted reservation and byte verification (standalone Node CLI not run); evidence at 7e77e299e5a7feffca399e0d653235b3a32229bc.

Matched source workload totals (51 binary symbols, known block framing, fixed-width count fields; prospective separate endpoint reads, not retroactive acquisition). Service tariff includes construction and exact rational extrema; validation and oracle/audit counted separately across all arms.

| Arm | Source reads | Payload bits | Service named operations | Zero-width workloads |
| --- | ---: | ---: | ---: | ---: |
| D raw order | 51 | 51 | 169 | 8/8 |
| B histogram | 51 | 42 | 3295 | 1/8 |
| C first | 69 | 60 | 1412 | 4/8 |
| C last | 69 | 60 | 1723 | 4/8 |
| C both | 87 | 78 | 1125 | 5/8 |

B/C also require 51 histogram increments each, not included in service tariff. D service includes direct count scan and rational entropy product. These are explicit model acquisition/payload counts, not measured transport/hardware. All 8 sources are selected, not random. Average interval width B 0.817 bits, first 0.370, last 0.240, both 0.177 (descriptive only). In 0101|001, first endpoints shrink feasible matrix count 9 to 4 but leave entropy width 1 bit; last endpoints narrow to about 0.459 bits. Full endpoints retain that width. The reverse has a different first/last response. Thus smaller matrix set need not mean smaller entropy interval, and location of observation matters. Full endpoints resolve 5/8 including one already resolved by histogram; all remaining ambiguous. Full-endpoint metadata uses more bits than raw in this small workload; narrower bounds reduce DP computation but do not guarantee an end-to-end win. No distribution over compatible words or universal ranking.

## Cost and stopping decision

Prefix observed 139286, final 19049 = 158335 named operations (final oracle 8022, audit 2749, validation 538, B service 3295, first 1412, last 1723, both 1125, raw 169, controls 16). Full conservative reservations 250000 + 250000 = 500000/500000; no unused reservation reclaimed. Peak tracked records final 48, prefix 41; predeclared logical envelope <16 MiB, not measured heap. Source count acquisition modeled separately, native overhead, allocation, serialization, framing and arbitrary-integer bit costs excluded; audit not apportioned by arm. No physical timing or probabilistic confidence. Scope remaining: larger complete ordered pairs each length 0..4 and triples each length 0..2 not exhaustively covered, nor all malformed input shapes; selected valid tuples and stated controls only. Stop because conservative budget exhausted; retry requires separately admitted broader enumeration, explicit wire framing and per-arm audit meter. No extra work authorized.