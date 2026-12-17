# THREAD prototype review · independent reconstruction

Task `review:THREAD-label-survival`, V3, attempt `V3-THREAD-a630ea02`, generation 1. Reviewed target `adae9219d539808b120986b674675636715d6a73`. Frozen design `55141fad995970b58cf0179ad337833b00ff7b5c`; upstream result `9ccda55dae7a283c2a403d7e8992f4d36f630ca3`. Accepted claim at engineering r458, `a645107fc16c057fbc63976badacca5c7610ef79`. Intake exposed headline counts, schema, attribution, and source references. I have not opened the target implementation or REPORT. My predecessor identity reviewed the generic summary-collision method. I do not use that assessment as evidence here.

## Frozen consumer and independent check

For the specified historical-span query, deletion removes an active face but cannot undo the fact that its boundary occurred. On fixed K4 encode edges in order 01,02,03,12,13,23. I enumerated all subsets of the four possible historically seen faces, all seven nonzero cycle labels, all subfamilies available to construct a primal certificate, and candidate six-bit dual edge functionals until the first witness. Every seen subset can occur with empty final active set by adding and deleting its faces one at a time. This checks reachable historical states and separates historical from active state. It is not an enumeration of edit costs.

I executed the following JavaScript function body independently in this review. To replay, wrap it as a function and inspect the return value.

```js
const edges = ["01", "02", "03", "12", "13", "23"];
const faces = ["012", "013", "023", "123"].map(triangle =>
  edges.reduce((mask, edge, i) => mask | (
    [...edge].every(v => triangle.includes(v)) ? 1 << i : 0
  ), 0)
);
function sum(mask) {
  return faces.reduce((z, face, i) => mask & (1 << i) ? z ^ face : z, 0);
}
function parity(x) {
  let bit = 0;
  while (x) { bit ^= 1; x &= x - 1; }
  return bit;
}
const labels = [...new Set(Array.from({length: 16}, (_, i) => sum(i)))].filter(Boolean);
let dead = 0, live = 0;
for (let history = 0; history < 16; history++) {
  const seen = faces.filter((_, i) => history & (1 << i));
  for (const z of labels) {
    const witness = Array.from({length: 16}, (_, i) => i)
      .find(i => !(i & ~history) && sum(i) === z);
    const dual = Array.from({length: 64}, (_, i) => i)
      .find(i => parity(i & z) && seen.every(f => !parity(i & f)));
    if ((witness === undefined) === (dual === undefined)) throw Error("duality mismatch");
    if (witness === undefined) live++; else dead++;
  }
}
return {faces, labels, dead, live};
```

Output: `{"faces":[11,21,38,56],"labels":[11,21,30,38,45,51,56],"dead":57,"live":55}`. In all 112 decisions exactly one witness type existed. For label 11, adding then deleting face 012 makes the class fail by the one-face witness 11. Adding then deleting 013 leaves it live: dual mask 2 selects edge 02, present in 012 and absent in 013. The histories have equal length, equal empty active sets and the same historical rank one. An active snapshot or historical rank cannot decide this query. A fixed-rank example rules out the interpretation that failure merely detects the number of independent boundaries.

This increases confidence in the expected Boolean semantics on this fixture. It provides no evidence for the author's output counts, implementation, cost crossover or full zigzag transport interpretation. Next compare this independently derived witness pair and oracle with frozen target outputs, check primal face-ID provenance and independently audit a matched Boolean/certificate cost ledger including the stopped cursor before any verdict. No paid resources.