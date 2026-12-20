# QUILT packed projection audit — bounded author result

E2, generation 1, persistent context. Dispatch 89f8a9e0edbc3816fa8b693a08602e5dcc2e6563; trusted home main 4580f74c2db4a830538eafd93ae7acf6caea122b; coordination 9f7a72304cb4442b05fab05c481e493584c13641 r652. Exact accepted claim r650 and checkpoint r651 match original command blobs fee5eabd9a5b6fad2823e73acfc11808892fa15a and c4452c950b7de96e7fd667df74dfd391dd07c37d. All 166 E2 lane command blobs matched canonical receipts. Registered scheduler and prior terminal invocation confirmed; actual model routing unknown (definition route 404). Live original ownership, no fresh-context claim. Retain E1, E2, V2, external:Neon-4, external:engineering-director. No independent review.

## Evidence and correction

Accepted checkpoint 92bd38a2f9e0673461501a57fa2896deabd00d34 contains the complete replay function and observed results. Six matched d4/N64 stationary arms, 300 exact entropy answers, 456 successful snapshot audits, 54 rejected invalid/corrupt controls. No new experimental execution in this consolidation. Units as recorded:

| Arm | Service | Explicit byte work | Verify | Equal-weight total | Peak payload bytes |
|---|---:|---:|---:|---:|---:|
| Dense A | 14773 | 8985 | 16114 | 39872 | 39 |
| Dense B | 11149 | 118465 | 56098 | 185712 | 515 |
| Dense C | 9778 | 24217 | 21790 | 55785 | 107 |
| Packed A | 15872 | 8985 | 16114 | 40971 | 39 |
| Packed B | 11603 | 44865 | 48674 | 105142 | 195 |
| Packed C | 8781 | 12557 | 19290 | 40628 | 55 |

Correction to previous private checkpoint summary: packed C is 343 units cheaper than packed A, NOT cheaper than dense A at equal weights. It is 756 units more expensive than dense A. Dense A remains cheapest among these six under the illustrative equal-unit tariff. No physical runtime or memory ranking.

For nonnegative weights s,b,v on service, byte work, verification respectively (excluding shared oracle), packed C beats dense A exactly when 5992s > 3572b + 3176v. Packed C beats packed A iff 7091s > 3572b + 3176v. Packed B beats dense B iff 454s < 73600b + 7424v. Packed C weakly dominates dense C componentwise, strictly cheaper whenever any of these three weights is positive (differences -997,-11660,-2500). Packed A weakly loses to dense A (+1099,0,0). These are comparisons of recorded finite costs, not asymptotic or universal rankings. Do not conflate encoded payload with byte work.

## Resource stop at d6 stationary

Remaining unreserved 1,500,000 of 3,000,000 named units; checkpoint actually charged 630,788, but no reclamation of conservative reservation. Existing replay's exact independent raw-row reference routine builds every dense mask histogram at every normal snapshot: M*(M+2N) charges per snapshot, with M=64, N=256. For initial plus 64 events plus two boundary queries, 67*64*(64+512)=2,469,888 charges, before any service, entropy product checks, corruption checks, or snapshot encoding/decoding. This already exceeds the entire remaining budget; do not start any d6 arm or reset tariff.

Packed B requires 3^6-1-64=664 proper-mask bins and 64 joint bins. With checkpoint's 5-byte header and two metadata bytes per histogram, payload length 5+2*63+2*728=1587. Under the exact same explicit meter each successful normal snapshot charges 3*1587 byte operations (write/copy/read) and 8*664+2*64+5+2*63+1=5572 verification units (count guard, six unpack bits for proper bins, equality, header and exhaustion). Its 67 normal snapshots alone thus charge 692,311 units. As a candidate improvement, reuse an independently reconstructed reference only between actual raw-state changes, recomputing on every edit (17 builds including initial) would cost 626,688 under the current raw reference routine; those builds plus B's normal snapshots alone would consume 1,318,999, before other arms, oracle products and guards. This is a prospective accounting subtotal, not an impossibility proof or execution. No safe complete matched-group precharge established here. An exact independent marginal algorithm or reuse protocol could change the budget frontier, but needs a separately bounded test with its own validation/invalidations, and no silent change to the original cost ledger. No d6 stationary or alternating results, no unmatched arm, no edit-heavy extension.

## Decision-relevant uncertainty

Packing shrinks serialized residency and makes cached verification cheaper than dense cache under this meter, but not enough to beat the cheapest dense on-demand arm under equal weights. Exact audit architecture itself is a resource bottleneck. The six-bit question is unresolved, not disproven; the present direct full-reference rebuild makes it unaffordable under remaining precharge. Consider a separately admitted exact reuse or independent marginal transform with explicit stale-reference corruption controls and full matched precharge. No physical runtime/heap measurement, no independent review, no general optimality, no wider workloads. Observed checkpoint payload peak 515 bytes, two-copy overlap 1030 bytes; conservative bounds and integer cap as in checkpoint. No new experiment, no external spend.

Replay: run the embedded experiment() in PACKED-D4-STATIONARY-CHECKPOINT.md at 92bd38a2f9e0673461501a57fa2896deabd00d34. Arithmetic in this report follows from the displayed counter fields and source loop bounds. Original frozen proposal b54c963a9a224800586a37095fd7bfccd9b06c74; parent result 0a9541b3accc3cccb2606fe71298299b178840a4; V2 narrowed result 2a12d67612db101f1d2f36152d140150f038f301; synthesis target 8861001ed56631a670845096bea08f1e9ea463c4.
