function rampN64Edits(){
 const N=64, prior=6460392, cap=10000000, bitCap=8192; let total=0,counts={},maxBits=0,cursor="setup",rows=[],error=null;
 const tick=(k,n=1)=>{if(prior+total+n>cap)throw Error("operation cap");total+=n;counts[k]=(counts[k]||0)+n};
 const width=x=>(x<0n?-x:x).toString(2).length;
 const op=(k,a,b)=>{tick("width_guard");let w=k==="mul"?width(a)+width(b):k==="add"||k==="sub"?Math.max(width(a),width(b))+1:Math.max(width(a),width(b));if(w>bitCap)throw Error("width cap");maxBits=Math.max(w,maxBits);tick(k);switch(k){case"add":return a+b;case"sub":return a-b;case"mul":return a*b;case"div":if(b===0n)throw Error("division zero");return a/b;case"mod":if(b===0n)throw Error("mod zero");return a%b}};
 const add=(a,b)=>op("add",a,b),sub=(a,b)=>op("sub",a,b),mul=(a,b)=>op("mul",a,b),div=(a,b)=>op("div",a,b),mod=(a,b)=>op("mod",a,b);
 const eqi=(a,b)=>{tick("compare");return a===b};
 function gcd(a,b){if(a<0n){tick("sign");a=sub(0n,a)}while(!eqi(b,0n)){tick("gcd_step");[a,b]=[b,mod(a,b)]}return a}
 function norm(a,b){tick("normalize");if(b<=0n)throw Error("denominator");let g=gcd(a,b);return[div(a,g),div(b,g)]}
 const ra=(a,b)=>norm(add(mul(a[0],b[1]),mul(b[0],a[1])),mul(a[1],b[1]));
 const rs=(a,b)=>norm(sub(mul(a[0],b[1]),mul(b[0],a[1])),mul(a[1],b[1]));
 const ri=(a,b)=>norm(mul(a[0],b),a[1]),eq=(a,b)=>eqi(mul(a[0],b[1]),mul(b[0],a[1]));
 const rd=(a,i)=>{tick("read");return a[i]},wr=(a,i,v)=>{tick("write");a[i]=v};
 const vec=(n,z)=>{let a=[];for(let i=0;i<n;i++){tick("index_step");wr(a,i,z)}return a};
 const stamp=()=>({total,counts:{...counts}}),diff=s=>({operations:total-s.total,counts:Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,v-(s.counts[k]||0)]).filter(([,v])=>v))});
 const txt=x=>x.map(String).join("/"), bytes=x=>Array.isArray(x)?x.reduce((s,y)=>s+bytes(y),0):typeof x==="bigint"?Math.ceil(width(x)/8):0;
 const copy=a=>{let b=[];for(let i=0;i<a.length;i++){tick("index_step");wr(b,i,rd(a,i))}return b};
 function oracle(c,k){let r=[0n,1n];for(let n=1;n<=N;n++){tick("index_step");let d=mul(2n,BigInt(n)),f=rd(c,n);tick("compare");if(k>d)r=ra(r,norm(mul(f,sub(k,d)),d))}return r}
 const start=stamp(),initial=vec(N+1,0n),edits=[],staticK=[];
 for(let n=1;n<=N;n++){tick("index_step");wr(initial,n,sub(mod(add(mul(17n,BigInt(n)),3n),11n),5n))}
 for(let j=2;j<=1;j++){tick("index_step");wr(staticK,j-2,BigInt(j))}
 for(let t=0;t<2*N;t++){tick("index_step");let b=BigInt(t);wr(edits,t,{i:Number(add(1n,mod(add(mul(37n,b),11n),BigInt(N)))),delta:sub(mod(add(mul(13n,b),7n),9n),4n),ks:[add(1n,mod(add(mul(53n,b),9n),BigInt(2*N+2))),BigInt(2*(N+1))]})}
 const staticExpected=staticK.map(k=>{tick("query_visit");return oracle(initial,k)}), sparseExpected=null,final=copy(initial),editExpected=[];
 for(const e of edits){tick("event_visit");wr(final,e.i,add(rd(final,e.i),e.delta));for(const k of e.ks){tick("query_visit");wr(editExpected,editExpected.length,oracle(final,k))}}
 const finalKnots=[];for(let n=0;n<=N+1;n++){tick("index_step");wr(finalKnots,n,oracle(final,mul(2n,BigInt(n))))}
 const setup=diff(start);
 function arm(kind,mode,work){
  let D=1n,raw=null,A=null,B=null,sa=0n,sb=0n,last=0,peakPayload=0,peakSnapshot=0,peakSlope=0,peakRecovered=0,peakCoexisting=0;
  const z=mode==="scaled"?0n:[0n,1n],plus=mode==="scaled"?add:ra;
  sa=z;sb=z;
  function payload(){return (raw?bytes(raw):0)+(A?bytes(A):0)+(B?bytes(B):0)+(kind==="scalar"?bytes(sa)+bytes(sb)+4:0)+(mode==="scaled"?bytes(D):0)}
  function observe(){peakPayload=Math.max(peakPayload,payload())}
  function term(f,n){let b=BigInt(n);if(mode==="rational")return[norm(f,b),[f,1n]];if(!eqi(mod(D,b),0n))throw Error("scale precondition");return[mul(f,div(D,b)),mul(f,D)]}
  function out(a,b,k){return mode==="scaled"?norm(sub(mul(k,a),mul(2n,b)),mul(2n,D)):rs(norm(mul(a[0],k),mul(2n,a[1])),b)}
  function rebuild(){for(let j=1;j<=N;j++){tick("index_step");let [a,b]=term(rd(raw,j),j);wr(A,j,plus(rd(A,j-1),a));wr(B,j,plus(rd(B,j-1),b))}}
  function update(n,f){tick("event_visit");if(kind==="scalar"){tick("compare");if(n!==last+1)throw Error("unsupported edit");last=n;let [a,b]=term(f,n);sa=plus(sa,a);sb=plus(sb,b);tick("state_write",2);return}if(kind==="direct"||kind==="weighted"||kind==="prefix"){wr(raw,n,add(rd(raw,n),f));if(kind==="prefix")rebuild();return}let [a,b]=term(f,n);for(let j=n;j<=N;){tick("index_step");wr(A,j,plus(rd(A,j),a));wr(B,j,plus(rd(B,j),b));tick("lowbit");j+=j&-j}}
  function ask(k){tick("query_visit");let m=Math.min(N,Number(div(k,2n)));tick("index_clamp");if(kind==="scalar"){tick("compare");if(k<mul(2n,BigInt(last)))throw Error("unsupported retrospective query");tick("state_read",2);return out(sa,sb,k)}
   if(kind==="prefix")return out(rd(A,m),rd(B,m),k);
   if(kind==="weighted"){let a=z;for(let j=1;j<=m;j++){tick("index_step");let den=mul(2n,BigInt(j)),f=rd(raw,j),d=sub(k,den);if(mode==="rational")a=ra(a,norm(mul(f,d),den));else{if(!eqi(mod(D,BigInt(j)),0n))throw Error("scale precondition");a=add(a,mul(mul(f,d),div(D,BigInt(j))))}}return mode==="scaled"?norm(a,mul(2n,D)):a}
   let a=z,b=z;if(kind==="direct"){for(let j=1;j<=m;j++){tick("index_step");let [x,y]=term(rd(raw,j),j);a=plus(a,x);b=plus(b,y)}}else{for(let j=m;j>0;){tick("index_step");a=plus(a,rd(A,j));b=plus(b,rd(B,j));tick("lowbit");j-=j&-j}}return out(a,b,k)}
  function check(g,e){if(!eq(g,e))throw Error("query mismatch "+cursor+" "+txt(g)+" != "+txt(e))}
  let s=stamp();if(mode==="scaled")for(let n=1;n<=N;n++){tick("index_step");let b=BigInt(n);D=mul(div(D,gcd(D,b)),b)}
  if(kind==="direct"||kind==="weighted"||kind==="prefix")raw=copy(initial);
  if(kind==="prefix"||kind==="fenwick"){A=vec(N+1,z);B=vec(N+1,z)}
  if(true){if(kind==="prefix")rebuild();if(kind==="fenwick"){
    for(let j=1;j<=N;j++){tick("index_step");let [a,b]=term(rd(initial,j),j);wr(A,j,plus(rd(A,j),a));wr(B,j,plus(rd(B,j),b));tick("lowbit");let p=j+(j&-j);if(p<=N){wr(A,p,plus(rd(A,p),rd(A,j)));wr(B,p,plus(rd(B,p),rd(B,j)))}}
  }}
  let init=diff(s);observe();let phases={build:init},checks=0,outputs=[],queryOps=0,updateOps=0,verifyOps=0;
  function timedQuery(k,e){let t=total,g=ask(k);queryOps+=total-t;t=total;check(g,e);verifyOps+=total-t;checks++;outputs.push(txt(g))}
  s=stamp();
  if(work==="dense"){for(let n=1;n<=N;n++){let t=total;update(n,rd(initial,n));updateOps+=total-t;observe();for(let j=0;j<2;j++){t=total;let k=rd(staticK,2*(n-1)+j),e=rd(staticExpected,2*(n-1)+j);queryOps+=total-t;timedQuery(k,e)}}}
  if(work==="static"){for(let i=0;i<staticK.length;i++){let t=total,k=rd(staticK,i),e=rd(staticExpected,i);queryOps+=total-t;timedQuery(k,e)}}
  if(work==="edits"){let qi=0;for(let e of edits){cursor=[work,mode,kind,'edit',Math.floor(qi/2),'update'].join('/');let t=total;update(e.i,e.delta);updateOps+=total-t;observe();for(let k of e.ks){cursor=[work,mode,kind,'query',qi].join('/');t=total;let v=rd(editExpected,qi++);queryOps+=total-t;timedQuery(k,v)}}}
  phases.exercise=diff(s);
  let inverseChecks=0,knotChecks=0,slopeChecks=0,table=[],slopes=[],recovered=[];
  if(work==="edits"&&kind!=="scalar"){
    s=stamp();for(let n=0;n<=N+1;n++){cursor=[work,mode,kind,'knotTable',n].join('/');tick("index_step");wr(table,n,ask(mul(2n,BigInt(n))))}phases.knotTable=diff(s);peakSnapshot=bytes(table);
    s=stamp();for(let n=0;n<=N+1;n++){cursor=[work,mode,kind,'knotVerify',n].join('/');tick("index_step");check(rd(table,n),rd(finalKnots,n));knotChecks++}phases.knotVerify=diff(s);
    s=stamp();for(let n=1;n<=N;n++){cursor=[work,mode,kind,'inverse',n].join('/');tick("index_step");wr(recovered,n-1,ri(ra(rs(rd(table,n+1),ri(rd(table,n),2n)),rd(table,n-1)),BigInt(n)))}phases.knotInverse=diff(s);peakRecovered=bytes(recovered);
    s=stamp();for(let n=1;n<=N;n++){cursor=[work,mode,kind,'inverseVerify',n].join('/');tick("index_step");check(rd(recovered,n-1),[rd(final,n),1n]);inverseChecks++}phases.inverseVerify=diff(s);
    // Derive explicit slope jumps from the observation table; no coefficient sidecar.
    s=stamp();for(let n=1;n<=N;n++){cursor=[work,mode,kind,'slopeBuild',n].join('/');tick("index_step");let left=rs(rd(table,n),rd(table,n-1)),right=rs(rd(table,n+1),rd(table,n));wr(slopes,n-1,rs(right,left))}phases.slopeJumpBuild=diff(s);peakSlope=bytes(slopes);
    s=stamp();for(let n=1;n<=N;n++){cursor=[work,mode,kind,'slopeVerify',n].join('/');tick("index_step");check(ri(rd(slopes,n-1),BigInt(n)),[rd(final,n),1n]);slopeChecks++}phases.slopeVerify=diff(s);peakCoexisting=payload()+peakSnapshot+peakSlope+peakRecovered;
  }
  return {kind,mode,work,D:String(D),phases,queryOps,updateOps,verifyOps,checks,knotChecks,inverseChecks,slopeChecks,outputs,recovered:recovered.map(txt),slopeJumps:slopes.map(txt),memory:{peakRetainedIntegerPayloadBytes:peakPayload,knotTableBytes:peakSnapshot,slopeJumpValuesBytes:peakSlope,recoveredBytes:peakRecovered,coexistingSnapshotPayloadBytes:peakCoexisting,transientIntegerPayloadUpperBytes:128*1024,notes:"magnitude bytes, min 1 per integer, scalar frontier 4 bytes, implicit fixed dense slope indices; transient bound 128 BigInt fields at 8192 bits, excludes runtime objects and text ledger; instrumentation unmetered"}};
 }
 let armStart=stamp();try{for(let work of ["edits"])for(let mode of ["scaled","rational"])for(let kind of ["fenwick","prefix","direct","weighted"]){cursor=[work,mode,kind,"build"].join("/");armStart=stamp();rows.push(arm(kind,mode,work))}}catch(e){error={cursor,message:String(e.message),partial:diff(armStart)}}
 return {N,prior,total,cumulative:prior+total,cap,maxBits,counts,setup,rows,error,scope:"N64 frozen 128 point increments, 256 exact queries per arm, post-edit snapshot/inverse/slope controls. Scalar incompatible (previous rejection checks); N256 unattempted. Scaled cohort first, then rational; fenwick/prefix/direct/weighted order in each.",meter:"Same named arithmetic/access convention as prior, includes explicit phases; control/field accesses and instrumentation not individually billed. Peak retained magnitude bytes sampled at construction and update boundaries, not transient within update. Shared fixture/ledger plus bounded transient <16 MiB integer payload under <=16384 fields at 8192-bit cap; text ledger and JS object overhead not measured. No physical heap/timing."};
}
console.log(JSON.stringify(rampN64Edits(),null,2));
