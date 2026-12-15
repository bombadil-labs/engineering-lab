const large = function large(){
const C={termToggles:0,pivotWordXors:0,truthEvaluations:0}, prior=103588, cap=10000000, used=()=>prior+Object.values(C).reduce((a,b)=>a+b,0), reports=[];
const key=(a,b)=>a===b?String(a):[Math.min(a,b),Math.max(a,b)].join(","), parse=k=>k.split(",").map(Number), span=k=>{const a=parse(k);return a.length===2?a[1]-a[0]:0}, pairs=(lo,hi)=>{let a=[];for(let i=lo;i<=hi;i++)for(let j=i+1;j<=hi;j++)a.push(key(i,j));return a};
const toggle=(s,k)=>{C.termToggles++;if(s.has(k))s.delete(k);else s.add(k)};
const xor=(a,b,w)=>{C.pivotWordXors+=Math.ceil(w/64);return a^b}, bit=i=>1n<<BigInt(i), hi=x=>x.toString(2).length-1;
for(const r of [4,8,16]){
 const P=pairs(-r,r), T=[...Array.from({length:2*r+3},(_,i)=>String(i-r-1)),...pairs(-r-1,r+1)], W=T.length,S=P.length, tw=Math.ceil(W/64),sw=Math.ceil(S/64), idx=new Map(T.map((k,i)=>[k,i])), pi=new Map(P.map((k,i)=>[k,i]));
 const bset=(ss,map)=>{let x=0n;for(const k of ss){if(!map.has(k))throw Error("out of radius "+k);x|=bit(map.get(k))}return x};
 const col=P.map(k=>{const [a,b]=parse(k),s=new Set();for(const i of [-1,1])for(const j of [-1,1])toggle(s,key(a+i,b+j));for(const i of [-1,1])toggle(s,key(a+i,b+i));return bset(s,idx)});
 const basis=new Map();for(let j=0;j<S;j++){let v=col[j],q=bit(j);while(v){const h=hi(v),p=basis.get(h);if(!p){basis.set(h,[v,q]);break}v=xor(v,p[0],W);q=xor(q,p[1],S)}}if(basis.size!==S)throw Error("rank");
 const dot=q=>{let v=0n;for(let j=0;j<S;j++)if(q&bit(j))v=xor(v,col[j],W);return v};
 let scans=0, pivotChecks=0, peakResidual=0, peakObserver=0;
 const peel=t=>{let R=new Set(T.filter((_,i)=>t&bit(i))),Q=new Set();peakResidual=Math.max(peakResidual,R.size);while(true){let k=null,m=2;for(const x of R){scans++;const d=span(x);if(d>m){k=x;m=d}}if(k===null)break;const [u,v]=parse(k),a=u+1,b=v-1;toggle(Q,key(a,b));toggle(R,key(u,v));toggle(R,key(a+1,b-1));peakObserver=Math.max(peakObserver,Q.size);peakResidual=Math.max(peakResidual,R.size)}return [bset(Q,pi),bset(R,idx)]};
 const solve=t=>{let v=t,q=0n;for(let h=W-1;h>=0;h--){pivotChecks++;const p=basis.get(h);if(p&&(v&bit(h))){v=xor(v,p[0],W);q=xor(q,p[1],S)}}return[q,v]};
 const fixtures=[];for(let i=0;i<W;i++){fixtures.push(["single",i,bit(i)]);if(r===4)for(let j=i+1;j<W;j++)fixtures.push(["double",[i,j],bit(i)|bit(j)])}
 // Deterministic constructed sources: fixed lexicographic prefix, evenly spaced indices, and full source.
 for(const n of [1,2,4,8,16,32].filter(x=>x<=S)){let prefix=(1n<<BigInt(n))-1n, spaced=0n;for(let j=0;j<n;j++)spaced|=bit(Math.floor(j*S/n));fixtures.push(["prefix",n,dot(prefix)],["spaced",n,dot(spaced)])}
 const all=(1n<<BigInt(S))-1n,dense=dot(all);fixtures.push(["dense","image",dense]);for(let i=0;i<W;i++)fixtures.push(["dense-perturb",i,xor(dense,bit(i),W)]);
 const summaries={},rows=[];let stopped=null;
 // Upper bound: <=S peels (span-descending unique coordinates); <=S basis XORs, <=2S replay XORs, two residual XORs.
 const bound=3*S+S*(tw+sw)+2*S*tw+2*tw;
 for(const [kind,label,t] of fixtures){if(used()+bound>cap){stopped={kind,label,used:used(),bound};break}
  const before={...C},scan0=scans,checks0=pivotChecks,[aq,ar]=peel(t),ac=C.termToggles-before.termToggles,[bq,br]=solve(t),bc=C.pivotWordXors-before.pivotWordXors;
  if((ar===0n)!==(br===0n)||ar===0n&&aq!==bq)throw Error("decision/witness mismatch "+r+" "+kind+" "+label);
  if(xor(dot(aq),ar,W)!==t||xor(dot(bq),br,W)!==t)throw Error("certificate mismatch "+r+" "+kind+" "+label);
  const z=summaries[kind]??={n:0,accepted:0,peelToggles:0,eliminationXors:0,residualScans:0,pivotChecks:0};z.n++;z.accepted+=Number(ar===0n);z.peelToggles+=ac;z.eliminationXors+=bc;z.residualScans+=scans-scan0;z.pivotChecks+=pivotChecks-checks0;
  rows.push([kind,label,t.toString(16),aq.toString(16),ar.toString(16),bq.toString(16),br.toString(16),ac,bc]);
 }
 reports.push({r,sourceTerms:S,targetTerms:W,rank:basis.size,scheduled:fixtures.length,completed:rows.length,summary:summaries,peakResidual,peakObserver,basisAndColumnCoefficientBits:S*W+basis.size*(W+S),rows,stopped});if(stopped)break;
}
return {prior,counts:C,total:used(),reports};
};
console.log(JSON.stringify(large(),null,2));
