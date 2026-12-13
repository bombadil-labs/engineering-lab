# Babel · Nine messages

Can a receiver infer the message while remaining uncertain about the channel?
This baseline originated in a Myk / ChatGPT exploration of communication
under unknown dynamics. ChatGPT wrote the [reference experiment](nine_messages.py).
Its results are computational, with no claim of novelty or independent review.

Run `python3 programs/babel/nine_messages.py` at the repository root without
optimization so that Python checks assertions. The sender chooses a balanced
twelve-bit ring. One of Wolfram rules 30, 45 and 110 acts synchronously throughout.
A fixed, unknown site is read at every tick starting at tick 1, 2, 3 or 4.
At most one bit in the entire record can flip. Both ends use one shared codebook.

| Readings | Largest message set | Largest set when the rule must also be recovered |
| --- | ---: | ---: |
| 24 | 7 | 6 |
| 25 | 8 | 7 |
| 31 | 8 | 8 |
| 32 | 9 | 8 |
| Unlimited | 9 | 8 |

The solver enumerates all 80 balanced rings up to rotation. It joins two seeds
when no received word can come from both, then finds a maximum clique.
For joint recovery a seed is excluded if distinct rules can produce the same
received word for that seed. For unlimited time it compares periodic tails
including phase and checks the prefix for correctable errors. The separate
decoder enumerates all 42,768 reception scenarios for the nine-codeword witness.

**Try breaking rule identification.** On seed 001100110011, site 2 (zero-based)
from tick 3 reads 1010… forever under both 45 and 110, even without noise.
This is an example of the [summary-collision method](../../exchange/README.md).
The exact result concerns one transmission on this ring. It gives no general rate.

**Next test.** Keep the original decoder as a control. Allow one missing tick
instead of one flipped bit. Which seed pairs collide first? Report a verified
lower bound separately from any proof of optimality.
