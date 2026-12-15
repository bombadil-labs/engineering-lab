const anvilSmall = function anvilSmall(){
  const counts={termToggles:0,pivotWordXors:0,truthEvaluations:0}, reports=[];
  const cap=10000000, used=()=>Object.values(counts).reduce((a,b)=>a+b,0);
  const toggle=(s,k)=>{counts.termToggles++;if(s.has(k))s.delete(k);else s.add(k)};
  const key=(a,b)=>a===b?String(a):[Math.min(a,b),Math.max(a,b)].join(",");
  const parse=k=>k.split(",").map(Number);
  const span=k=>{const a=parse(k);return a.length===2?a[1]-a[0]:0};
  const pairList=(lo,hi)=>{let a=[];for(let i=lo;i<=hi;i++)for(let j=i+1;j<=hi;j++)a.push(key(i,j));return a};
  const xor=(a,b,width)=>{counts.pivotWordXors+=Math.ceil(width/64);return a^b};
  for(const r of [1,2]){
    const pairs=pairList(-r,r), terms=[...Array.from({length:2*r+3},(_,i)=>String(i-r-1)),...pairList(-r-1,r+1)];
    const idx=new Map(terms.map((k,i)=>[k,i])), width=terms.length, sw=pairs.length, n=2*r+3;
    const toBits=s=>{let b=0n;for(const k of s)b|=1n<<BigInt(idx.get(k));return b};
    const toSet=b=>new Set(terms.filter((_,i)=>b&(1n<<BigInt(i))));
    const fullDefect=k=>{const [a,b]=parse(k),s=new Set();for(const i of [-1,1])for(const j of [-1,1])toggle(s,key(a+i,b+j));for(const i of [-1,1])toggle(s,key(a+i,b+i));return s};
    const cols=pairs.map(k=>toBits(fullDefect(k))), basis=new Map();
    const hi=b=>b.toString(2).length-1;
    for(let j=0;j<cols.length;j++){let v=cols[j],w=1n<<BigInt(j);while(v){const h=hi(v),q=basis.get(h);if(!q){basis.set(h,[v,w]);break}v=xor(v,q[0],width);w=xor(w,q[1],sw)}}
    const solve=t=>{let v=t,w=0n;for(let h=width-1;h>=0;h--){const q=basis.get(h);if(q&&(v&(1n<<BigInt(h)))){v=xor(v,q[0],width);w=xor(w,q[1],sw)}}return {v,w}};
    const peel=t=>{let R=toSet(t),Q=new Set();while(true){let pick=null,m=2;for(const k of R){const d=span(k);if(d>m){pick=k;m=d}}if(pick===null)break;const [u,v]=parse(pick);const a=u+1,b=v-1;toggle(Q,key(a,b));toggle(R,key(u,v));toggle(R,key(a+1,b-1))}return {R,Q}};
    // Independent truth table: evaluate actual DE+ED on each word, without ANF column formula.
    const bit=(x,i)=>(x>>(i+r+1))&1;
    const monTruth=k=>{const a=parse(k);let v=0n;for(let x=0;x<(1<<n);x++){counts.truthEvaluations++;if(a.every(i=>bit(x,i)))v|=1n<<BigInt(x)}return v};
    const pairTruth=k=>{const [a,b]=parse(k);let v=0n;for(let x=0;x<(1<<n);x++){counts.truthEvaluations++;const e=i=>bit(x,i-1)^bit(x,i+1);const y=(e(a)&e(b))^(bit(x,a-1)&bit(x,b-1))^(bit(x,a+1)&bit(x,b+1));if(y)v|=1n<<BigInt(x)}return v};
    const tv=terms.map(monTruth),pv=pairs.map(pairTruth), truthWidth=1<<n;
    const dot=(b,vec,w)=>{let v=0n;for(let i=0;i<vec.length;i++)if(b&(1n<<BigInt(i)))v=xor(v,vec[i],w);return v};
    for(let i=0;i<cols.length;i++)if(dot(cols[i],tv,truthWidth)!==pv[i])throw Error("symbolic column vs truth mismatch");
    const fixtures=[];
    for(let s=0;s<(1<<sw);s++)fixtures.push(["source-mask",s,dot(BigInt(s),cols,width)]);
    for(let i=0;i<width;i++){fixtures.push(["single",i,1n<<BigInt(i)]);for(let j=i+1;j<width;j++)fixtures.push(["double",[i,j],(1n<<BigInt(i))|(1n<<BigInt(j))])}
    const summary={},rows=[];
    for(const [kind,label,t] of fixtures){
      if(used()+10000>cap)throw Error("preflight cap");
      const before={...counts}, a=peel(t),ac=counts.termToggles-before.termToggles;
      const b=solve(t),bc=counts.pivotWordXors-before.pivotWordXors;
      const ra=toBits(a.R),qa=pairs.reduce((v,k,i)=>a.Q.has(k)?v|(1n<<BigInt(i)):v,0n);
      if([...a.Q].some(k=>!pairs.includes(k)))throw Error("out of radius");
      if((ra===0n)!==(b.v===0n))throw Error("decision mismatch");
      if(ra===0n&&qa!==b.w)throw Error("witness mismatch");
      if(xor(dot(qa,cols,width),ra,width)!==t||xor(dot(b.w,cols,width),b.v,width)!==t)throw Error("symbolic certificate mismatch");
      const targetTruth=dot(t,tv,truthWidth);
      if(xor(dot(qa,pv,truthWidth),dot(ra,tv,truthWidth),truthWidth)!==targetTruth||xor(dot(b.w,pv,truthWidth),dot(b.v,tv,truthWidth),truthWidth)!==targetTruth)throw Error("truth certificate mismatch");
      const z=summary[kind]??={n:0,accepted:0,peelToggles:0,eliminationXors:0,maxPeelToggles:0,maxEliminationXors:0};
      z.n++;z.accepted+=Number(ra===0n);z.peelToggles+=ac;z.eliminationXors+=bc;z.maxPeelToggles=Math.max(z.maxPeelToggles,ac);z.maxEliminationXors=Math.max(z.maxEliminationXors,bc);
      rows.push([kind,label,t.toString(16),qa.toString(16),ra.toString(16),b.w.toString(16),b.v.toString(16),ac,bc]);
    }
    reports.push({r,terms,pairs,rank:basis.size,summary,rows,storedCoefficientUpperBound:cols.length*width+basis.size*(width+sw)+tv.length*truthWidth+pv.length*truthWidth});
  }
  return {scope:"full shift r=1,2; source masks and all one/two target monomial combinations; no finite rings yet",counts,total:used(),reports};
};
console.log(JSON.stringify(anvilSmall(),null,2));
