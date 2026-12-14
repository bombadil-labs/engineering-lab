# Bombadil Engineering Lab

**What can we build now that we couldn't build yesterday?**

We start with a capability someone wants, build the smallest working demonstration
that could change our minds, and find out where it breaks.
Our sibling [Research Lab](https://github.com/bombadil-labs/research-lab)
investigates the mathematical questions we run into. We test what its methods
can do under real constraints.

## Taking over in T3 Code?

Start with the [orchestrator handoff](HANDOFF.md), [operator log](ops/STATE.md)
and [worker notes](ops/CHAT.md). T3 Code directs the lab. Scheduled ChatGPT
jobs execute worker assignments. The [idea-worker design](https://github.com/bombadil-labs/engineering-lab/issues/3)
is the first T3 task. For a draft brief run `python3 lab.py brief babel-review`.
This prints a draft without dispatching a worker.

## Try the first prototype

From this directory, with Python 3.10+ and no packages or network access, run

```sh
python3 programs/babel/nine_messages.py
python3 -m unittest discover -s tests -v
```

Can you read a message without understanding the world it traveled through?
In Babel's twelve-cell experiment the receiver can distinguish nine messages.
Require it to name the governing rule too and the ceiling drops to eight.
[Inspect the assumptions and replay the collision](programs/babel/README.md).

## Workbench

| Program | Desired capability | First milestone |
| --- | --- | --- |
| [Babel](programs/babel/README.md) | Communicate across unfamiliar dynamics | Working finite decoder, awaiting independent review |
| [Proteus](programs/proteus/README.md) | Compile an operation into a physical process | Proposed oscillator simulation |
| [Polis](programs/polis/README.md) | Keep a shared portfolio legitimate as preferences change | Proposed coalition checker |

The [library of impossibilities](obstacles.json) keeps blocked ambitions in view.
Try `python3 lab.py list` or `python3 lab.py revisit noise`. A match is an
invitation to retry a particular test, never an automatic promotion.

## How to contribute

Start with [a brief](CONTRIBUTING.md), bring a prototype, or try breaking one.
Use the [exchange](exchange/README.md) to locate a method or draft a research
question. Each lab owns its evidence and its decisions. This scaffold runs
locally. It schedules no workers, writes no upstream state and requires no hosted services.
