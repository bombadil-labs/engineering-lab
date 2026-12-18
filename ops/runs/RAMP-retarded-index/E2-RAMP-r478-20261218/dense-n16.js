function rampCheckpoint(){
 const N=16, LIMIT=10000000, BIT=8192;
 let total=0, tally={}, peak=0;
 const tick=(k,n=1)=>{if(total+n>LIMIT)throw Error("operation cap");total+=n;tally[k]=(tally[k]||0)+n};
 const width=x=>(x<0n?-x:x).toString(2).length;
 const guard=(a,b,k)=>{tick("width_guard");const w=k==="mul"?width(a)+width(b):k==="add"||k==="sub"?Math.max(width(a),width(b))+1:Math.max(width(a),width(b));if(w>BIT)throw Error("width cap");peak=Math.max(peak,w)};
 const op=(k,a,b)=>{guard(a,b,k);tick(k);if(k==="add")return a+b;if(k==="sub")return a-b;if(k==="mul")return a*b;if(k==="div"){if(!b)throw Error("divide by zero");return a/b}if(k==="mod"){if(!b)throw Error("mod zero");return a%b}throw Error(k)};
 const add=(a,b)=>op("add",a,b),sub=(a,b)=>op("sub",a,b),mul=(a,b)=>op("mul",a,b),div=(a,b)=>op("div",a,b),mod=(a,b)=>op("mod",a,b);
 const cmp=(a,b)=>{tick("compare");return a===b};
 const gcd=(a,b)=>{if(a<0n){tick("sign");a=sub(0n,a)}while(!cmp(b,0n)){tick("gcd_step");[a,b]=[b,mod(a,b)]}return a};
 const norm=(a,b)=>{tick("normalize");if(b<=0n)throw Error("denominator");const g=gcd(a,b);return [div(a,g),div(b,g)]};
 const ra=(a,b)=>norm(add(mul(a[0],b[1]),mul(b[0],a[1])),mul(a[1],b[1]));
 const rs=(a,b)=>norm(sub(mul(a[0],b[1]),mul(b[0],a[1])),mul(a[1],b[1]));
 const ri=(a,b)=>norm(mul(a[0],b),a[1]);
 const eq=(a,b)=>cmp(mul(a[0],b[1]),mul(b[0],a[1]));
 const rd=(a,i)=>{tick("read");return a[i]},wr=(a,i,v)=>{tick("write");a[i]=v};
 const vec=(n,z)=>{let a=[];for(let i=0;i<n;i++){tick("index_step");wr(a,i,z)}return a};
 const state=()=>({total,tally:{...tally}});
 const diff=(s)=>({operations:total-s.total,counts:Object.fromEntries(Object.keys(tally).map(k=>[k,tally[k]-(s.tally[k]||0)]).filter(x=>x[1]))});
 const show=x=>x.map(String).join("/");
 const workload=()=>{const out=[];for(let n=1;n<=N;n++){tick("index_step");let f=sub(mod(add(mul(17n,BigInt(n)),3n),11n),5n);wr(out,n-1,{n,f,k0:mul(2n,BigInt(n)),k1:add(mul(2n,BigInt(n)),1n)})}return out};
 // Oracle uses weighted individual terms, not A/B.
 function oracle(coeff,k){let r=[0n,1n];for(let n=1;n<=N;n++){tick("index_step");const den=mul(2n,BigInt(n)),f=rd(coeff,n);tick("compare");if(k>den)r=ra(r,norm(mul(f,sub(k,den)),den))}return r}
 const start=state(), w=workload(), coeff=vec(N+1,0n), expected=[];
 for(const e of w){tick("event_visit");wr(coeff,e.n,e.f);for(const k of [e.k0,e.k1]){tick("query_visit");wr(expected,expected.length,oracle(coeff,k))}}
 const knots=[];for(let n=0;n<=N+1;n++){tick("index_step");wr(knots,n,oracle(coeff,mul(2n,BigInt(n))))}
 const oracleCost=diff(start);
 const rows=[];
 function arm(kind,mode){
  const begin=state();let D=1n;
  if(mode==="scaled")for(let n=1;n<=N;n++){tick("index_step");const b=BigInt(n);D=mul(div(D,gcd(D,b)),b)}
  const z=mode==="scaled"?0n:[0n,1n], plus=mode==="scaled"?add:ra;
  const term=(f,n)=>{const b=BigInt(n);if(mode==="rational")return [norm(f,b),[f,1n]];if(!cmp(mod(D,b),0n))throw Error("scale");return [mul(f,div(D,b)),mul(f,D)]};
  const output=(a,b,k)=>mode==="scaled"?norm(sub(mul(k,a),mul(2n,b)),mul(2n,D)):rs(norm(mul(a[0],k),mul(2n,a[1])),b);
  let raw=kind==="direct"||kind==="prefix"?vec(N+1,0n):null;
  let A=kind==="prefix"||kind==="fenwick"?vec(N+1,z):null, B=kind==="prefix"||kind==="fenwick"?vec(N+1,z):null;
  let sa=z,sb=z,last=0;
  const init=diff(begin), updateStart=state();let upd=0,query=0,verify=0,checks=0,queries=0,rejected=[];
  function update(n,f){tick("event_visit");if(kind==="scalar"){tick("compare");if(n!==last+1)throw Error("unsupported edit");last=n;const [a,b]=term(f,n);sa=plus(sa,a);sb=plus(sb,b);tick("state_write",2);return}
   if(kind==="direct"||kind==="prefix"){wr(raw,n,add(rd(raw,n),f));if(kind==="direct")return;
    for(let j=1;j<=N;j++){tick("index_step");const [a,b]=term(rd(raw,j),j);wr(A,j,plus(rd(A,j-1),a));wr(B,j,plus(rd(B,j-1),b))}return}
   const [a,b]=term(f,n);for(let j=n;j<=N;){tick("index_step");wr(A,j,plus(rd(A,j),a));wr(B,j,plus(rd(B,j),b));tick("lowbit");j+=j&-j}
  }
  function ask(k){tick("query_visit");const bound=Number(div(k,2n));const m=Math.min(N,bound);tick("index_clamp");
   if(kind==="scalar"){tick("compare");if(k<mul(2n,BigInt(last)))throw Error("unsupported retrospective query");tick("state_read",2);return output(sa,sb,k)}
   if(kind==="prefix")return output(rd(A,m),rd(B,m),k);
   let a=z,b=z;
   if(kind==="direct"){for(let j=1;j<=m;j++){tick("index_step");const [x,y]=term(rd(raw,j),j);a=plus(a,x);b=plus(b,y)}}
   else for(let j=m;j>0;){tick("index_step");a=plus(a,rd(A,j));b=plus(b,rd(B,j));tick("lowbit");j-=j&-j}
   return output(a,b,k)
  }
  let qi=0;
  for(const e of w){let s=total;update(e.n,e.f);upd+=total-s;for(const k of [e.k0,e.k1]){s=total;const got=ask(k);query+=total-s;s=total;if(!eq(got,rd(expected,qi++)))throw Error("append mismatch "+kind+mode);verify+=total-s;checks++;queries++}}
  const append=diff(updateStart);
  const snapStart=state();let recon=[],snapchecks=0;
  if(kind!=="scalar"){
    let table=[];for(let n=0;n<=N+1;n++){tick("index_step");const got=ask(mul(2n,BigInt(n)));wr(table,n,got);if(!eq(got,rd(knots,n)))throw Error("knot mismatch");snapchecks++}
    // Reconstruction reads only table; coefficients consulted only after reconstruction.
    for(let n=1;n<=N;n++){tick("index_step");wr(recon,n-1,ri(ra(rs(rd(table,n+1),ri(rd(table,n),2n)),rd(table,n-1)),BigInt(n)))}
    for(let n=1;n<=N;n++){tick("index_step");if(!eq(rd(recon,n-1),[rd(coeff,n),1n]))throw Error("inverse mismatch");snapchecks++}
  }else{
    for(const [name,fn] of [["retrospective",()=>ask(2n)],["past edit",()=>update(1,1n)],["full inverse",()=>{tick("contract_reject");throw Error("unsupported full inverse")}]]){
      try{fn();throw Error("invalid accepted")}catch(e){if(!String(e.message).startsWith("unsupported"))throw e;rejected.push(name)}
    }
  }
  const snapshot=diff(snapStart);
  return {kind,mode,D:String(D),init,append,updates:upd,queries:query,verification:verify,appendChecks:checks,queryCount:queries,snapshot,snapshotChecks:snapchecks,rejected,recovered:recon.map(show),retainedSlots:kind==="scalar"?3:kind==="direct"?N+1:kind==="prefix"?3*(N+1):2*(N+1),slotNote:"scalar includes last index; scale D separately; rational slots are pairs"};
 }
 for(const mode of ["rational","scaled"])for(const kind of ["direct","prefix","fenwick","scalar"])rows.push(arm(kind,mode));
 const s=state();const witness=vec(N+1,0n);wr(witness,1,1n);wr(witness,2,-4n);wr(witness,3,3n);let A=[0n,1n],B=0n;
 for(let n=1;n<=3;n++){tick("index_step");const f=rd(witness,n);A=ra(A,norm(f,BigInt(n)));B=add(B,f)}
 if(!eq(A,[0n,1n])||!cmp(B,0n))throw Error("witness moments");
 const witnessValues=[];for(const k of [4n,6n,7n,32n,34n]){const v=oracle(witness,k);if(!eq(v,[k===4n?1n:0n,1n]))throw Error("witness");witnessValues.push([String(k),show(v)])}
 return {N,limit:LIMIT,total,counts:tally,peakConservativeBits:peak,oracleCost,rows,witness:{A:show(A),B:String(B),valuesAtHalfNumerator:witnessValues,cost:diff(s)},modeledPayloadGuard:"N=16, at most 4096 simultaneously resident BigInt fields including all saved outputs and transient values, each <=8192 bits by arithmetic guard, <=4 MiB integer payload (excludes JS runtime overhead); no physical allocation claim",meter:"All named numeric primitives, normalization, gcd steps, accesses, index/loop visits and workload generation charged; control branches and ledger instrumentation itself not individually billed. Width checks conservative per arithmetic result; count not physical timing. Snapshot query+inverse+verification combined.",scope:"dense append N=16 plus full integer knot reconstruction and witness; no static half-grid batch, sparse workload, point edits, N64/256 yet"};
}
console.log(JSON.stringify(rampCheckpoint(),null,2));
