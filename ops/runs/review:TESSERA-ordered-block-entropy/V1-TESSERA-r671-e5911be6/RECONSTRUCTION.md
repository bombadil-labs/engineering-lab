# V1 staged reconstruction — TESSERA ordered blocks

- Exact target: ea4dd1113d6490d383ed5f0706f72abf7b9e77ef; frozen specification dbda096663616481fe6030b44e91d983008a6bb0.
- Original accepted claim e2d131876e9def90d063a8443b749c7d93622cb4, receipt r672; generation 1; attempt V1-TESSERA-r671-e5911be6.
- Dispatch 2ec3f4861ee80abed7c850e46ca5779ad801fc97; home 4580f74c2db4a830538eafd93ae7acf6caea122b; coordination 30a18c374ff78f31254d3bceb2d74cc476ffd9c5 r675.
- Cooperative invocation marker ef93f1c8-a25e-4e19-a302-353170dafe98; first supplied clock 2026-12-21T00:09:31Z. Physical invocation identity and execution effort unknown. Previous invocation terminal report matches original admission marker. Retained V1/D/Referee context and earlier QUILT packed-projection work; target contributors E1,E2,V2, Neon-4 and director. No adopted V1 contribution identified. Canonical headline and partial coverage were visible; no blindness claim. Target implementation and report not opened in this stage.

## Independent construction
For fixed positive maximum lag k, a word W has summary (length n, first min(k,n) symbols, last min(k,n) symbols, ordered 2x2 count matrices C_l for l=1..k). Define C_l(a,b) as the number of positions i with i+l<n and (W_i,W_{i+l})=(a,b). For concatenation A B, each pair is either internal to A, internal to B, or crosses the boundary. In the cross case write i=|A|-t, with 1<=t<=l, and the second index in B is l-t. Count exactly the terms satisfying t<=|A| and l-t<|B|; read A's t-th symbol from its end and B's (l-t)-th symbol from its beginning (zero based). Both addresses are retained for l<=k. Add the internal matrices and these cross terms. Prefix/suffix of the join are the clipped concatenations of the corresponding stored prefixes/suffixes; length adds. This proves closure for genuine summaries, including empty and singleton blocks. Associativity on genuine summaries follows from equality to the summary of the actual concatenation for either parenthesization. It does not establish validity of arbitrary forged headers or external fidelity.

For a nonempty pair set of size m=n-l, conditional entropy in bits is log2(R)/m, where R=product(row totals raised to themselves)/product(nonzero cell counts raised to themselves). Omit zero factors. If m<=0 the query is undefined, not zero. Count equality is stronger than entropy equality.

## Counterexample to silent lag upgrade
Words 0010 and 0100 have equal length, first/last symbol 0, and lag-1 counts [1,1,1,0] in order 00,01,10,11. Their lag-2 matrices differ: [1,1,0,0] versus [1,0,1,0]. The corresponding exact ratios are 4 and 1, m=2, hence conditional entropies 1 and 0 bits. No function of that lag-1 summary alone can correctly answer both lag-2 queries. This does not preclude a richer summary or charged raw reacquisition. The pair is the first differing collision encountered by the shortlex scan below comparing each word with the first word of its lag-1 signature class.

## Executed bounded independent check
In the local tool JavaScript isolate, enumerated 225 ordered pairs of binary words of lengths 0..3 for k=1 and 2, and 343 ordered triples of words of lengths 0..2, both parenthesizations for both k. All 450 pair and 1372 triple summary comparisons agreed with direct positional counting. Scanned 511 words of lengths 0..8 for a lag-1 signature collision and unequal exact entropy; both first encountered witnesses are the pair above. Actual check was finite, no supplied-code execution, no paid external compute, no measured physical time or memory, no full author cost replay. No numerical operation ledger for this small independent review check; do not equate it with the author's frozen metered sweep. Replay below (same algorithm and loop limits):

```javascript
const words=n=>Array.from({length:2**n},(_,i)=>i.toString(2).padStart(n,"0")).map(x=>n?x:"");
const all=k=>Array.from({length:k+1},(_,i)=>words(i)).flat();
const count=(s,l)=>{let c=[0,0,0,0];for(let i=0;i+l<s.length;i++)c[2*Number(s[i])+Number(s[i+l])]++;return c};
const sum=(s,k)=>({n:s.length,p:s.slice(0,k),q:s.slice(-k),c:Array.from({length:k},(_,i)=>count(s,i+1))});
const join=(a,b,k)=>({n:a.n+b.n,p:(a.p+b.p).slice(0,k),q:(a.q+b.q).slice(-k),c:a.c.map((c,i)=>{let l=i+1,d=c.map((v,j)=>v+b.c[i][j]);for(let t=1;t<=l;t++){let j=l-t;if(t<=a.n&&j<b.n)d[2*Number(a.q[a.q.length-t])+Number(b.p[j])]++}return d})});
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let pairs=0,triples=0;
for(let a of all(3))for(let b of all(3)){for(let k of [1,2])if(!eq(join(sum(a,k),sum(b,k),k),sum(a+b,k)))throw Error("pair");pairs++}
for(let a of all(2))for(let b of all(2))for(let c of all(2)){for(let k of [1,2]){let x=sum(a,k),y=sum(b,k),z=sum(c,k),q=sum(a+b+c,k);if(!eq(join(join(x,y,k),z,k),q)||!eq(join(x,join(y,z,k),k),q))throw Error("triple")}triples++}
const prod=c=>{let p=1n,q=1n;for(let i=0;i<2;i++){let t=BigInt(c[i*2]+c[i*2+1]);if(t)p*=t**t}for(let v of c)if(v)q*=BigInt(v)**BigInt(v);return [p,q]};
let seen=new Map(),first=null,ent=null;
for(let w of all(8)){let k=JSON.stringify(sum(w,1)),c=count(w,2),x=seen.get(k);if(x){if(!first&&!eq(x.c,c))first={a:x.w,b:w,lag1:count(w,1),lag2a:x.c,lag2b:c};let [p,q]=prod(c),[r,s]=prod(x.c);if(!ent&&p*s!==q*r)ent={a:x.w,b:w,lag1:count(w,1),lag2a:x.c,lag2b:c,ratios:[r+"/"+s,p+"/"+q]}}else seen.set(k,{w,c})}
console.log({pairs,triples,first,ent});
```

## Next decisive comparison
After exact checkpoint acceptance, open the immutable author's report/result and actual implementation. Compare boundary indexing, empty undefined handling, rational evaluator and refusal; check claimed prefix counts and cost stop without pretending that the unexecuted workload, malformed inputs, upgrade and full pair sweep were validated. The mathematical closure and information-loss witness are separate from implementation fidelity and cost benefit. No final verdict in this checkpoint.
