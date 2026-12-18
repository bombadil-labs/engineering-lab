# GLASS chart review · staged reconstruction

V3, task `review:GLASS-root-free-chart`, attempt `V3-GLASS-065735db`, generation 1. Exact target `5f0aa622bd9abc6223c1952d113b1e73a263dca5`, frozen E3 design `1590e77f63f3760c9211c62da4154b029b04c5f1`. Engineering accepted claim at r498 (79dcc6c9a5fd4b7395fb1ea5f84d2b66b029b4a8). Marker 065735db-44d2-463a-85e3-841b145bb19c; first clock 2026-12-18T05:46:44Z. Method definition, proposed formula and contributor metadata available at intake. No target code, report or author-derived ledger used to construct this check.

### Prediction in root coordinates

On the split squarefree controls take a polynomial h of degree below six. Let u be the degree-below-six representative of f' h modulo f. At each root x its value is f'(x)h(x). Interpolating u with the six cardinal polynomials shows that the contribution to u'(x) from the value at y distinct from x has weight f'(x)/(f'(y)(x-y)). The diagonal derivative of the cardinal polynomial is f''(x)/(2f'(x)). Subtract that diagonal contribution and divide by f'(x). The remaining output is the sum of h(y)/(x-y) over y distinct from x. This supplies an independent direct root-sum oracle for the frozen forward operator. Division is defined at every root of these fixtures.

Reduction must occur *before* differentiation: two representatives differing by f times a polynomial have equal root values, but their derivatives can differ at those roots. Using an ordinary product rule before reducing can therefore alter the operator.

### Executed finite check

I constructed each of the first 12 lexicographic six-element root sets in F11 specified by the proposal. For each fixture and each of the six input power monomials, I compared the root-sum oracle with monic polynomial long division followed by representative differentiation, evaluating all six coordinates. The 432 comparisons matched. Evaluation on six distinct roots determines a polynomial of degree below six, so the comparisons cover the linear operator on each tested split algebra.

A deliberately incorrect control differentiated the unreduced product. It disagreed in 332 of 432 coordinates. For roots 0 through 5, input h=X and coordinate x=0, the required sum is −5=6 modulo 11. The shortcut gives 1. This is an implementation discriminator and not evidence that E1's code uses the shortcut.

This checkpoint raises confidence in the proposed split forward operator and isolates a concrete failure mode. It supplies no observation about actual submitted outputs, mixed descent, orientation signs, the shifted guard, inverse validation, or cost. Next inspect the target implementation and retained ledger, compare completed forward rows with this oracle, and trace a guard/orientation and cost row or report the first unavailable evidence. No paid compute.

### Replay

Executed in a local JavaScript isolate with checkSplit(). The scalar inverses at validation roots implement the independent diagnostic; they are not a root-free production implementation or a cost measurement.

```js
function checkSplit() {
  const mod = a => (a % 11 + 11) % 11;
  function inv(a) {
    for (let b=1; b<11; b++) if (mod(a*b)===1) return b;
    throw Error("singular denominator");
  }
  const value = (p,x) => p.reduceRight((acc,c)=>mod(acc*x+c),0);
  const deriv = p => p.slice(1).map((c,i)=>mod((i+1)*c));
  function multiplyByLinear(p, root) {
    const q = Array(p.length+1).fill(0);
    p.forEach((a,k)=>{q[k]=mod(q[k]-root*a); q[k+1]=mod(q[k+1]+a)});
    return q;
  }
  function reduce(p,f) {
    const q = p.slice();
    while (q.length>6) {
      const lead=q[q.length-1], shift=q.length-7;
      for(let i=0;i<7;i++) q[shift+i]=mod(q[shift+i]-lead*f[i]);
      q.pop();
    }
    return q;
  }
  const subsets=[];
  function visit(prefix,start) {
    if(prefix.length===6){subsets.push(prefix);return}
    for(let i=start;i<=10;i++) visit([...prefix,i],i+1);
  }
  visit([],0);
  let comparisons=0,mismatches=0,omittedReductionDiffs=0,first=null;
  for(const roots of subsets.slice(0,12)){
    const f=roots.reduce(multiplyByLinear,[1]), fp=deriv(f), fpp=deriv(fp);
    for(let k=0;k<6;k++){
      const raw=[...Array(k).fill(0),...fp], reduced=reduce(raw,f);
      for(const x of roots){
        const reference=mod(roots.reduce((sum,y)=>y===x?sum:sum+mod(y**k)*inv(x-y),0));
        const diagonal=mod(value(fpp,x)*inv(2*value(fp,x)));
        const normalized=p=>mod((value(deriv(p),x)-diagonal*value(p,x))*inv(value(fp,x)));
        const observed=normalized(reduced), shortcut=normalized(raw);
        comparisons++; if(reference!==observed)mismatches++;
        if(shortcut!==reference){
          omittedReductionDiffs++;
          if(!first)first={roots,k,x,reference,shortcut};
        }
      }
    }
  }
  return {comparisons,mismatches,omittedReductionDiffs,first};
}
```
