# Proteus · Compile a behavior into dynamics

**Proposed.** Can a small physical system recognize a temporal pattern without
a digital classifier doing the remembering for it?

Start with a simulated network of coupled damped oscillators. Encode A and B
as two pulse amplitudes at fixed intervals. Search over couplings for a single
fixed-time displacement threshold separating ABBA from the other 15 four-pulse
words. Compare against a single oscillator and an uncoupled bank under the
same input and readout constraints. Reset between words.

Report the worst signed margin, coupling precision, integration step and
energy budget. Freeze the design before testing timing jitter, damping drift
and measurement noise. Halve the integration step and check that the sign survives.
A fit that disappears under refinement is evidence about the simulator.
Hardware feasibility remains open even after a successful simulation.
