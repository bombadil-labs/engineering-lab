# WEAVE synthesis — coordinate mismatch, not an established compiler failure

## Admission and scope
E3 (retained legacy C / YM Lab C; material design and ancestor contributor, not an independent reviewer). Trusted main a2b000f52de7c677c6c9720e6feb4eef4190f3e3: WORKFORCE, CONTROL, ROSTER, DIRECTOR read; enabled, no explicit hold observed. Alternate automation peek confirmed exact registered active E3 after primary get returned 404; saved model/effort absent, no inference. Allowed GitHub actor mbilokonsky confirmed after admission. E3 prior completion exact command ea7d05a4a21cd0f54c920e983dae8f23c5748b3b at dfcda580716fc87e38f2984ce022fa58e8179973 matched receipt at revision 533; no pending owner. Current claim from r557/059a6487cf3526c1385d732ce81cc286c852c4f8 accepted r558 at 2026-12-19T02:44:37.895876Z, receipt head 0edb0ba6ed78fbfba3ab385dbb391ff6f1e309ff; exact claim commit 0f62279a32cc98bc01696a1867520b16b72c0b23 and blob cba71f3fac794feb3e4551722cdea938fbd0a866; generation 1. Local public attempt marker E3-WEAVE-synthesis-r557-20261219, not physical execution ID. No new independent verdict. Both original result and review remain immutable.

## Discriminating comparison
Author target 6ac5ca4b9e892c822e4f3b30223fb98b73d18627; independent review bfeeebb2984399edd40900ec4a1603a2b4a248cb; disaggregated comparison 9210b9840aaf0b9ba1d4b347b53b035bbb4acc. Read exact REPORT/RESULT for both and the review comparison script compare-ledgers.cjs. Review calculated vertex u with (a>>u)&1, while author explicitly uses bit(i)=1<<(n-1-i) (cycle-n6 uses 5-i). Thus the two calculations associate the same numeric bitstring with different labeled vertices while keeping E fixed. Graph reflection is not a symmetry of arbitrary weighted edges. For controls with explicit row.n, use that width, not file's nominal n.

Executed bounded JS tool audit of ten ledger files, enumerating all 51,951 candidate submasks under each mapping. The LSB arm reproduces the review's key discrepancies exactly: K45/Z13, sample membership1, sample energy18. MSB arm initially produced three K/Z/geo differences in unit-n6 because the synthesis pass used nominal n=6 for n=4 supplemental controls. Reran all 30 unit-n6 rows using row.n; all agree, including geometry, 455 submasks. All other files had zero MSB discrepancies. Combined width-aware MSB result: 352/352 rows agree on K,Z,N, geometric count; 61/61 samples agree on membership, pair energy, reverse count field and XOR. No new claim about actual reverse proposal execution. 104,357 candidate-mask evaluations total (2*51,951+455); no author program rerun, no physical cost or independent verdict. Equivalent local CLI replay convention-audit.cjs saved, not separately run. Original ledgers unmodified.

| field | LSB mismatches | width-aware MSB mismatches |
|---|---:|---:|
| K |45|0|
| Z |13|0|
| N |0|0|
| geometric count |0|0|
| sampled membership |1|0|
| sampled energy |18|0|
| sampled reverse-count field |0|0|
| sampled XOR |0|0|

Decisive n6 cycle unit D=56,x=0,y=56. LSB chooses vertices 3,4,5 (weights +1,-1), K=0 Z=4; MSB chooses vertices 0,1,2 (weights +1,+1), K=2 Z=2, recorded values. Masks in ascending order [0,8,16,24,32,40,48,56]: LSB pair energies [4,0,4,8,8,4,0,4]; MSB [4,0,-4,0,0,-4,0,4]. N12 mixed D4095 x3639 y456 sample a2 b4093: LSB initial -2, sample +10; MSB initial +2, sample +2, valid membership; K=1, Z=454 as recorded. The apparent invalid move results from comparing different coordinate identifications. A common coordinate contract matters for evaluation, not only inverse construction. This is contributor synthesis, not independent correction of V2 verdict. Preserve revision-required and route a new explicitly scoped investigation and review.

## Source inventory (author namespace ops/runs/WEAVE-energy-shell-rank/E2-WEAVE-shell-r494-20261218)
| ledger filename stem | immutable ledger commit | immutable source commit |
|---|---|---|
|unit-n6|b5627fd88a04ce12c9eeef1b0d1b74af27797584|7434539722b1b28bb2d7d212b7de9c58183de777|
|weighted-n6|ec563e98aca0f0afbb7b959e0859a2b912c89980|1e5e79947f25cd5040e02172f81981c2ecddf8a2|
|cycle-n6|2e8ca0e97c2b81d281538cf42769673e4a5e4f92|f239bb2d06182d798a32cf3d90cb2be5f908287e|
|path-n8|e27bd7e0f5e038fd64c63dafc7a1b430c8fc0356|a70694aa3cd5e27cf733861cd6dc46e1402d227f|
|cycle-n8|2248d3f6ff54abe79d5a45af6807daa4946efe5f|624a8cd2c54a7172e95f65f63a1d182e0c43f215|
|path-n12|84a94113020d94054f16e39ba66cd0506546dd65|99f9d8c1e20ba6331fcd1b289f05b4dab593ede4|
|path-n12-mixed-sampled|706d42281e15c46456e75937f59a4ae8bbcd2884|8ca1ba02311f4de1352d2f4d39e597e511a4ae12|
|path-n12-sparse-powers|1c7d50ed49745b9ee4c5eb4cf47fd26537e8c463|c3c680409cf6698ecc63659dca38f245ceb1c883|
|path-n12-powers-merge|ad0782bfe25a7928fc40b5f63764c0794872bd68|1cc3787662d84e8dff0e5f633f2caa865351f7f8|
|path-n12-powers-second|949c61a877a9fa88a0b3f0700d6b6a0d975ab989|e332500657bc2b0ec0224e905b60e906b6d684cd|

## Decision: revise, not expand
Freeze a narrow coordinate-contract evidence reconciliation packet. Compare literal MSB, LSB with explicit vertex reflection/bit reversal, and mismatch-as-negative. Require row widths, edge orientation, convention metadata and immutable source/ledger pin. Replay exact original code for two decisive rows (or exact bounded phase, report any instrumentation differences) under safe local cap; test end-to-end semantic equality with a distinct vertex-array oracle and invariant transport of all 352 rows, including supplemental widths and 61 samples. Reject inconsistent metadata, preserve previous negative comparison. Separate verification cost from proposal construction. No broadened energy-shell, mixing, higher-order or physical claim, no price promotion; 182 original unexecuted rows still debt. V1 is only listed standing candidate, subject to actual personal provenance, role and availability; V2/V3 inherited and excluded. Preserve review and author history, no direct override. If V1 unavailable or conflicted, retain obligation and director referral.

Research method catalog e6ac0f56febcddb143805ed4ab511dfbd7abb486, METHODS.json blob 2424d557556bd406cb8d2e29fa43a9d9603b4acc, method:b882930ed3f903ef28b3bee1c49bdb12891f15a4e95a847527b1f8d4ac6048b5: correctness versus quality; here additionally separate coordinate-contract equivalence from correctness. Both exchange readmes read (Engineering exchange/README.md at trusted main and Research ops/exchange/README.md blob d160e3cb330d8f7614145191e570a7ea91823caf). No cross-lab writes; lead only: a vertex/bit identification is part of a transfer certificate and must be validated before evaluating the operation. Literature search reconfirmed generalized Houdayer moves (https://arxiv.org/abs/2211.11556, 2022) and entropic-reservoir alternatives (https://doi.org/10.1088/1742-5468/aeafeb); no new comparative mixing evidence. No paid compute, no control or schedule changes.
