# Arithmetic erratum to RANDOM-PREFIX80-CHECKPOINT.md

Append-only correction to checkpoint 9d7428e4942062b426aaca71425b8e33671394b5. The exact immutable ledger and all aggregate values are unchanged. The two manually transcribed example costs were incorrect. Recomputed directly from ledger 8388d24e0e1e68ec2a780d66fda0abc4ac0a0567:

n4-s1-o0: {"C":394,"D":427,"E":478}

n4-s1-o1: {"C":790,"D":855,"E":816}

Also, arm C as well as D/E is cheaper than A in aggregate when conditional verification is excluded (C=100078, A=102670). This does not change the conclusions; E has fewer leaves but higher cost than C on n4-s1-o1, and both D/E cost more on n4-s1-o0. No new solver run or command; this is an append-only transcription correction within the same admitted attempt. Refer to this file in the next checkpoint/final result.