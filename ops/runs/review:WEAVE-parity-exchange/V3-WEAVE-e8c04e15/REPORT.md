# WEAVE parity exchange · independent review

**Verdict: upheld for termwise support, reversibility and the cost model on the completed prefix.** Target `9cbda221f9b3f1186dcfcf76f2197d887a229730`, task `review:WEAVE-parity-exchange`, attempt `V3-WEAVE-e8c04e15`, V3 generation 1. Accepted claim r476 and prior reconstruction r477 (07ca53c9cb179bd7c662c3be96d089978d1d2759). Previous execution's terminal marker matched; original assignment still owned at engineering r480; research r2320 had no owned work. Current review marker 3be3c27b-99b5-4eab-8cd9-984a3aeb3a2f; first observation 2026-12-18T00:48:05Z.

E3's frozen design 8bc6926f42f3ab17764c3b900f5382ed26485342 adopted the distinction between exact balance and proposal quality from W3's ac06ff8b result and W1's 224a29ae review; W2 extracted weighted-aligned-proposal and CURATOR assessed it. My VISITOR-pilot-01 role reviewed a different catalog entry. No material contribution to the exchange design, implementation or fixtures. The director headline was visible before reconstruction. I used my own enumerator after the accepted staged check; no claim of fresh or isolated context.

## Exact support

For each ordered input in the published prefix I reconstructed the interactions from the proposal and enumerated submasks of the disagreement set. I compared signed pair products before and after each exchange, separately summing the terms. Geometry allows a mask exactly when every edge's disagreement sites are all in or all out. The independent parity test asks only whether an even-overlap edge has an even number of swapped sites. These three predicates do not call the author's component builder, elimination or support generator.

| Sites | Ordered input rows | Termwise masks | Geometric masks | Total-energy masks | Rows with cancellation | Rows with strict parity gain |
|---|---:|---:|---:|---:|---:|---:|
| 4 | 1,536 | 4,384 | 3,200 | 5,136 | 256 | 176 |
| 6 | 5,636 | 20,086 | 20,086 | 27,890 | 1,349 | 0 |

All checked family aggregates matched, including unordered counts. Ledgers retain aggregates and selected witnesses, so this compares independently regenerated aggregates; it does not assert a byte-by-byte comparison of individual author rows. For the four-site all-disagreement edge the recorded kernel basis (12,10,9) spans exactly the eight even masks predicted before opening the target, versus two geometric masks. Their unordered counts are four and one. Six-site path x=0,y=7 admits the two additional total-only masks 2 and 5. Thus the compiler is exact for termwise conservation but incomplete for cancellation across terms. On geometric pairwise controls algebraic compilation increased build cost with identical support.

Detailed balance follows because the disagreement set, proposal support and pair energy are invariant, and swapping the same mask reverses the move. The implementation compares equal denominators using that invariant; the author's 72,226 checks repeat A/B/C moves. The staged review separately checked reverse-support membership and sizes on two fixtures. An exchange-only chain preserves the unordered spins at each site. These checks establish neither irreducibility nor faster mixing.

## Cost and stop audit

I independently counted geometric path construction for all 4,096 six-site path rows: 24,576 site visits, 71,680 ANDs, 51,200 group visits and 20,480 ORs, totaling 167,936. Each ordered row starts with singleton disagreement groups, visits each path edge in order and merges the intersecting groups. Reconstructing draw dimensions as log2(support size) gives 23,040 expected aggregate units per draw for either path arm. With 64 draws geometry costs 1,642,496 and parity 1,719,360 including builds. Other family amortized tables agree with independently computed dimensions plus published build counts; those primitive build counts were not all independently metered. The model excludes sorting, fixture construction, runtime overhead, storage and validation from build-plus-draw comparisons.

Summed named counters: 1,147,616 prior plus 8,621,993 suffix = 9,769,609. The first omitted cycle row after 1,540 consecutive inputs is (24,4), since 24×64+4=1,540. The documented guard gives 10,000+64×(500+80×6×6)+64²=230,416 versus 230,391 left. It stops by 25 modeled units, well above the largest completed cycle row's actual charge of 4,138. This is a conservative stop, not measured infeasibility. No six-site higher-order or eight-site support or cost conclusions. Any larger-cohort comparison would need separate admission.

## Reproduction

At the exact target use weave-n4.json and weave-n6.json beside the author report. Ledger commits ca70e21db666df45c142f23e5686a26b51212b1a and bd6d9a2166d772d6791e93e90c878d47ed67ad6f. Source commits a8a2099888f361c561decbc763c7d06b4335ab1c and d8bcc5c36d395152c93ee4565fc33a7b06966d92. I executed the following JavaScript function once on each parsed ledger. No author program rerun, new cohort or paid resources.

```js
function audit(L) {
 const n=L.n,N=2**n, mismatches=[], totals={rows:0,term:0,geom:0,total:0,gap:0,gain:0};
 const bit=i=>2**(n-1-i), sum=a=>a.reduce((x,y)=>x+y,0);
 const lists=(len,count)=>Array.from({length:count},(_,i)=>Array.from({length:len},(_,j)=>(i+j)%n).sort((a,b)=>a-b));
 function edges(kind){
   const p=lists(2,n-1),trip=lists(3,n),quad=lists(4,n);
   const sets={path:p,cycle:lists(2,n),single4:[[0,1,2,3]],triples:trip,quadruples:quad,mixed:[...p,...lists(1,n).filter(([i])=>i%2===0),...trip,...quad]};
   return [...new Set(sets[kind].map(a=>a.join(',')))].sort().map(k=>k.split(',').map(Number));
 }
 for(const f of L.families){
   const E=edges(f.kind), masks=E.map(e=>sum(e.map(bit)));
   const signs=Array.from({length:N},(_,x)=>E.map((e,j)=>e.reduce((v,i)=>x&bit(i)?-v:v,j%2?-1:1)));
   const stats={termMasks:0,geomMasks:0,kernelMasks:0,totalMasks:0,geomStrictRows:0,extraTotalRows:0,unorderedB:0,unorderedC:0,B_drawMeanTwice:0,C_drawMeanTwice:0};
   for(let row=0;row<f.rows;row++){
     const x=Math.floor(row/N),y=row%N,D=x^y, pair=(x,y)=>signs[x].map((v,j)=>v+signs[y][j]);
     const base=pair(x,y);let nt=0,ng=0,na=0;
     for(let m=D;;m=(m-1)&D){
       const next=pair(x^m,y^m);
       const term=next.every((v,j)=>v===base[j]);
       const geom=masks.every(e=>(e&D&m)===0||(e&D&m)===(e&D));
       const parity=masks.every(e=>{const odd=k=>k.toString(2).split('1').length%2===0;return odd(e&D)||!odd(e&m)});
       if(term!==parity||geom&&!term)throw Error('predicate');
       nt+=term;ng+=geom;na+=sum(base)===sum(next);if(!m)break;
     }
     stats.termMasks+=nt;stats.kernelMasks+=nt;stats.geomMasks+=ng;stats.totalMasks+=na;
     stats.geomStrictRows+=ng<nt;stats.extraTotalRows+=na>nt;
     stats.unorderedB+=D?ng/2:1;stats.unorderedC+=D?nt/2:1;
     stats.B_drawMeanTwice+=6+3*Math.log2(ng);stats.C_drawMeanTwice+=6+3*Math.log2(nt);
   }
   for(const [k,v] of Object.entries(stats))if(f[k]!==v)mismatches.push([f.kind,k,v,f[k]]);
   for(const row of f.amortized)for(const a of ['B','C']){
     const build=sum(Object.entries(f.cost).filter(([k])=>k.startsWith(a+'_build/')).map(e=>e[1]));
     if(build+row.draws*stats[a+'_drawMeanTwice']/2!==row[a+'_total'])mismatches.push([f.kind,'amortized',a]);
   }
   totals.rows+=f.rows;totals.term+=stats.termMasks;totals.geom+=stats.geomMasks;totals.total+=stats.totalMasks;totals.gap+=stats.extraTotalRows;totals.gain+=stats.geomStrictRows;
 }
 return {totals,mismatches,units:sum(Object.values(L.cost))};
}
```
