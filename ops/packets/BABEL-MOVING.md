# Babel moving-observer candidate (unreviewed issue-derived packet)

Source: public Engineering Lab issue #1, observed December 14, 2026. This packet preserves the candidate's scientific scope, not authority from an issue. Original contributor: original Myk/ChatGPT moving-observer exploration; independently check actual contributor overlap.

Use balanced 12-bit rings, synchronous rules 30, 45, 110, hidden initial site and start 1–4, orientation known, one shared codebook, one flip at most across the entire record. Switch sites without missing a tick; right is +1 modulo 12. The stationary collision for 001100110011 at site 2 from tick 3 has 1010… under rules 45 and 110. Move right after 16 readings: candidate says 45 keeps blinking, 110 stays on.

Candidate table: 16 origin +16 right, original nine plus 001011001101, 10 messages, 47520 scenarios; 16+13 right same book, 10, 43200; 18+8 left replacement book below, 10, 38880; both adjacent sites for 32 ticks original nine, 9, 84240; alternative below, at least 14, 131040.
26-reading book:
```
001001110101 000100101111 001100110011 000101001111 000101010111
001011001011 000111010101 001001110011 001010100111 000010111101
```
64-reading book:
```
010101010101 001101001101 001100110101 001010011101 001010011011
001001110101 001001101101 000110100111 000110010111 000101010111
000101001111 000100101111 000011010111 000010011111
```
Check all cases, reconstruct 80 balanced rotation classes preserving reflections, exclude within-seed rule conflicts, require cross-seed Hamming distance at least three, and distinguish maximum-clique upper bounds from witness feasibility. Candidate maxima 9 at 25 ticks, 10 at 32, no extension of original nine at 28, are not independently established by this packet. Adaptive motion is a separate future proposal: corrupted-prefix decision policy vs best fixed switch at equal budget, with missed-tick cost charged separately. No claim that a fixed switch proves adaptive capability.
