# QUILT independent reconstruction

Target `4453aad8372db7b8169e9f17dad243d80b087b2f`. Original fixture `b54c963a9a224800586a37095fd7bfccd9b06c74`. V3 read queue and specification metadata and retained previous context. The target implementation, REPORT and RESULT were unopened for this run. This checkpoint tests the frozen d4/N64 stationary reference only.

At the initial state and after every one of 64 events I compared compact labeled counts from two constructions. One scans the independent rows and packs selected coordinates into a label. The other builds the joint histogram independently of the producer and eliminates the lowest absent coordinate at each step. Its two child bins partition the rows for the requested label. Queries reuse the reference and each scheduled replacement rebuilds it. The checks include empty and full masks and zero bins.

All 5,265 cell comparisons agreed. Of 16 replacements, 15 changed a row. At event zero the count of code 13 fell from five to four after row 11 changed to code 7. A stale reference is observably wrong at that labeled bin although the total remains 64. This supports reference reuse across query-only events for this fixture. It leaves producer decoding, source fidelity, and relative cost untested. Next compare against the exact submitted report and test whether its claimed verification includes every labeled bin and validates source content separately from epoch.

Local Node invocation, one process, no paid services. Replay with node on the following source.

```js
const rows = Array.from({length:64}, (_,i) => ((17*i+3)^Math.floor(i/3)) % 16);
function scan(mask) {
  const bits = [0,1,2,3].filter(b => mask & (1<<b));
  const bins = Array(2**bits.length).fill(0);
  for (const x of rows) {
    let label = 0;
    for (const [j,b] of bits.entries()) label += ((x>>b)&1)<<j;
    bins[label]++;
  }
  return bins;
}
function transform() {
  const tables = [];
  tables[15] = Array(16).fill(0);
  for (const x of rows) tables[15][x]++;
  for (let m=14; m>=0; m--) {
    const bit = [0,1,2,3].find(b => !(m & (1<<b)));
    const parent = tables[m | (1<<bit)];
    // All lower coordinates are present because bit was the lowest absent.
    const low = (1<<bit)-1;
    tables[m] = Array.from({length:parent.length/2}, (_,j) => {
      const left = ((j & ~low)<<1) | (j & low);
      return parent[left] + parent[left | (1<<bit)];
    });
  }
  return tables;
}
let cache=transform(), cells=0, changed=0, staleWitness;
for (let t=-1;t<64;t++) {
  if (t>=0 && t%4===0) {
    const i=(37*t+11)%64, before=rows[i], after=(13*t+7)%16;
    rows[i]=after;
    if (before!==after) {
      changed++;
      staleWitness ??= {t,i,before,after,oldCount:cache[15][before],newCount:scan(15)[before]};
    }
    cache=transform();
  }
  for (let m=0;m<16;m++) {
    const expected=scan(m);
    for (let j=0;j<expected.length;j++) {
      if (expected[j]!==cache[m][j]) throw Error([t,m,j].join('/'));
      cells++;
    }
  }
}
console.log(JSON.stringify({cells,changed,staleWitness}));
```

Observed output

```json
{"cells":5265,"changed":15,"staleWitness":{"t":0,"i":11,"before":13,"after":7,"oldCount":5,"newCount":4}}
```
