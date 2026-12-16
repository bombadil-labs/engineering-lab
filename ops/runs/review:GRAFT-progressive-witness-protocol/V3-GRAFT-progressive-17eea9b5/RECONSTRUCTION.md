# Progressive GRAFT review — independent reconstruction

Target `59c6019ee23304a82fb0046ff0c58a01d2e08e65`. Original attempt E3-GRAFT-progressive-r349-20261216. V3 claim accepted at Engineering revision 359. This is the first substantive checkpoint for this review.

## Frozen inputs and exposure

E1's frozen continuation `66536f098c48b5e901663dc1ff0f82472ed786e6` sets the witness demand, codecs, controls and cost contract. I used the fixture definitions in the predecessor E3 source at `8e606f54331ca621f9251e4d7d86be5910935903` and the original proposal `8eb1e87dc9541db66f8dde424bb5d887254f190b`. The design already discloses the 398-bit prediction. The target result's attribution fields were inspected for admission. I did not consult the target implementation, measured ledger or report for this reconstruction. The accepted claim records the inherited W1/W2/W3/CURATOR, E3, V1/V2 and E1 history and the V3 alias check. This is a persistent reviewer context.

## Exact test

Enumerate each original subspace directly over binary vectors. For the two vertical kernels form their sum K. Give each coset the least integer representative. A pivot is a bit position which occurs as the highest set bit of some kernel vector. Each representative has zeros at every pivot because adding such a vector would otherwise reduce it. Two lifts in the same coset with identical pivot bits must coincide: a nonzero difference in K has a highest set bit at one of those pivots. Consequently the q nonpivot bits of the representative plus the h−q original pivot bits recover the full h-bit local lift. This proof includes the empty-word endpoints.

For every fixture and every hidden word I checked uniqueness of that split. For every visible input and every pair of available local lifts, equality of representatives agreed with direct intersection of the fibers. For compatible pairs I decoded the original lifts, found the difference as a sum of local vertical shifts and checked a common witness in both original fibers. This decoder is a finite independent oracle. Its lookup table and full fibers do not model the cost or access rights of an isolated production arm.

Across the 64 seeds, one pass of all 1,024 visible inputs produced 190 joint successes. All 2,916 compatible local-lift pairs passed. With a witness requested at every success, two D replies each carry h bits, while two D′ replies each carry h−q bits. The difference totals **398 payload bits**. With separate frames and equal five-byte headers, the difference instead sums twice the difference of rounded *per-reply* byte lengths. It is **12 bytes**. At h=4 a partial-byte saving usually leaves the payload at one byte. Only eliminating the payload byte saves one byte per reply, and both headers still travel. These are independent contract predictions for a full pass. Target execution coverage and actual serialization remain to be checked.

The seven original controls, in frozen order, give D-to-D′ savings of [0,0,12,6,0,8,12] logical bits and [0,0,0,0,0,2,0] framed bytes under this demand schedule. The full-K control gives no saving; the zero-K control saves two bytes on one success. This comparison alone cannot rank C, D and D′ end to end, price setup and recovery, certify a parser or establish elapsed latency.

## Reproduction

Executed the following JavaScript function in a local V8 isolate. The charged target benchmark was not extended.

```js
function reconstruct(){
  const span=generators=>generators.reduce((s,v)=>new Set([...s,...Array.from(s,x=>x^v)]),new Set([0]))
  function fixture(d,h,A,B){
    const L=span(A), M=span(B), hidden=1<<h
    const fibers=(S,x)=>Array.from({length:hidden},(_,y)=>y).filter(y=>S.has(x+(y<<d)))
    const KL=fibers(L,0), KM=fibers(M,0), K=span([...KL,...KM])
    const pivots=[]
    for(let j=0;j<h;j++)if([...K].some(v=>(v>>j)===1))pivots.push(j)
    const q=h-pivots.length
    const pivotWord=y=>pivots.reduce((p,j,i)=>p|(((y>>j)&1)<<i),0)
    const residue=y=>Math.min(...Array.from(K,k=>y^k))
    const decode=new Map()
    for(let y=0;y<hidden;y++){
      const key=residue(y)+"/"+pivotWord(y)
      if(decode.has(key))throw Error("split collision")
      decode.set(key,y)
    }
    let feasible=0, pairs=0
    for(let x=0;x<(1<<d);x++){
      const l=fibers(L,x),m=fibers(M,x),ok=l.some(y=>m.includes(y))
      if(ok)feasible++
      for(const a of l)for(const b of m){
        if((residue(a)===residue(b))!==ok)throw Error("decision")
        if(!ok)continue
        const restore=y=>decode.get(residue(y)+"/"+pivotWord(y))
        const u=restore(a),v=restore(b)
        const shift=KL.find(k=>KM.includes(k^u^v))
        if(shift===undefined||!l.includes(u^shift)||!m.includes(u^shift))throw Error("witness")
        pairs++
      }
    }
    // D and D-prime differ only in the two reply payloads on demanded witnesses.
    return {q,h,feasible,pairs,bits:2*q*feasible,bytes:2*feasible*(Math.ceil(h/8)-Math.ceil((h-q)/8))}
  }
  const controls=[[4,0,[1,2,4],[2,4,8]],[0,4,[1,2,4],[2,4,8]],[4,4,[17,34,64],[17]],[4,4,[17,32],[1,32]],[4,4,[1,16,32,64,128],[1]],[4,4,[17],[1]],[4,4,[17],[1,16]]].map(v=>fixture(...v))
  const seeds=[]
  for(let seed=1;seed<=64;seed++){
    let state=seed
    const draw=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return state&255}
    const a=Array.from({length:1+seed%8},draw),b=Array.from({length:1+(seed+3)%8},draw)
    seeds.push(fixture(4,4,a,b))
  }
  const totals=Object.fromEntries(["feasible","pairs","bits","bytes"].map(k=>[k,seeds.reduce((a,v)=>a+v[k],0)]))
  return {controls,seedTotals:totals,seedCount:seeds.length}
}
console.log(reconstruct())
```

## Next check

Read the exact prototype and its charged cursor. Compare reached cases with the independent oracle, including setup and repeat amortization, empty payload framing, byte alignment and malformed frames. Verify checker state isolation, retained query identity, exact witness replay and actual budget accounting. Qualify any eventual verdict by measured coverage. No terminal verdict at this checkpoint.

Review invocation 17eea9b5-cf20-424b-8179-0f32c89edce1, first recorded clock 2026-12-16 18:48:30 UTC.
