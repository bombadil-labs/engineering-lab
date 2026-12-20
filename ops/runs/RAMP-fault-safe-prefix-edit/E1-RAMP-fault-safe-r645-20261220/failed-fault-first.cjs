"use strict";
// Verbatim experiment function transcribed from the failed execution call; not rerun.
function experiment(){
  const N=16, cap=1000000, payloadCap=32*1024*1024, widthCap=8192, counts={}, widths={}, armCosts={}, records=[];
  let total=0,maxBits=0,peak=0,arm="setup",phase="setup",remaining=null;
  const bits=x=>typeof x==="bigint"?(x<0n?-x:x).toString(2).length:typeof x==="number"&&Number.isSafeInteger(x)?Math.abs(x).toString(2).length:0;
  function tick(k,...xs){if(total>=cap)throw Error("global cap");if(remaining!==null){if(remaining===0){remaining=null;throw Error("injected meter cap")}remaining--}let w=0;for(const x of xs){const b=bits(x);if(b>widthCap)throw Error("width cap");w+=b;maxBits=Math.max(maxBits,b)}total++;const key=arm+"/"+phase+"/"+k;counts[key]=(counts[key]||0)+1;widths[key]=(widths[key]||0)+w;armCosts[arm]=(armCosts[arm]||0)+1;}
  function op(k,a,b){const bound=k==="mul"?bits(a)+bits(b):k==="add"||k==="sub"?Math.max(bits(a),bits(b))+1:bits(a);if(bound>widthCap)throw Error("width preflight");tick(k,a,b);const c=k==="add"?a+b:k==="sub"?a-b:k==="mul"?a*b:k==="div"?a/b:a%b; const key=arm+"/"+phase+"/"+k; widths[key]+=bits(c);maxBits=Math.max(maxBits,bits(c));return c}
  const A=(a,b)=>op("add",a,b),S=(a,b)=>op("sub",a,b),M=(a,b)=>op("mul",a,b),Q=(a,b)=>op("div",a,b),R=(a,b)=>op("mod",a,b);
  function rd(a,i){tick("index-read",i,a[i]);return a[i]}function wr(a,i,v){tick("index-write",i,v);a[i]=v}function inc(i){tick("index-add",i,1,i+1);return i+1}
  function guard(ok){tick("branch");if(!ok)throw Error("guard")}
  function eq(a,b){tick("compare",a,b);return a===b}
  function gcd(a,b){tick("gcd",a,b);while(!eq(b,0n)){const t=R(a,b);a=b;b=t}return a}
  function scale(n){let d=1n;for(let i=1;i<=n;i=inc(i))d=M(Q(d,gcd(d,BigInt(i))),BigInt(i));return d}
  const D=scale(N);
  function alloc(n){tick("allocation",n);const a=[];for(let i=0;i<n;i=inc(i))wr(a,i,0n);return a}
  function seed(n){const f=alloc(n+1);for(let i=1;i<=n;i=inc(i))wr(f,i,S(R(A(M(17n,BigInt(i)),3n),11n),5n));return f}
  function build(f,n,d){const a=alloc(n+1),b=alloc(n+1);for(let i=1;i<=n;i=inc(i)){const x=rd(f,i);wr(a,i,A(rd(a,i-1),M(Q(d,BigInt(i)),x)));wr(b,i,A(rd(b,i-1),x))}return {a,b}}
  function copyArray(a){const b=alloc(a.length);for(let i=0;i<a.length;i=inc(i))wr(b,i,rd(a,i));return b}
  function dump(st){for(const a of [st.a,st.b])for(let i=0;i<a.length;i=inc(i))tick("serialize-integer",rd(a,i));const s=JSON.stringify(st,(_,v)=>typeof v==="bigint"?v.toString():v);tick("serialize-payload",s.length);return s}
  function observePayload(...states){const bytes=states.reduce((s,x)=>s+dump(x).length,0);peak=Math.max(peak,bytes);guard(bytes<payloadCap);return bytes}
  function edit(st,i,d,n,scale){guard(Number.isInteger(i)&&i>=1&&i<=n);guard(typeof d==="bigint");tick("dispatch");const w=M(Q(scale,BigInt(i)),d);for(let j=i;j<=n;j=inc(j)){wr(st.a,j,A(rd(st.a,j),w));wr(st.b,j,A(rd(st.b,j),d))}}
  function validate(st,f,n,scale){let ok=true;for(let i=1;i<=n;i=inc(i)){const v=S(rd(st.b,i),rd(st.b,i-1)), w=S(rd(st.a,i),rd(st.a,i-1));if(!eq(v,rd(f,i))||!eq(w,M(Q(scale,BigInt(i)),v)))ok=false}
    for(const q of [0n,2n,BigInt(n+1),BigInt(2*n),BigInt(2*(n+1))]){let k=Math.min(n,Number(q/2n));tick("query-index",q,k);const actual=S(M(q,rd(st.a,k)),M(M(2n,scale),rd(st.b,k)));let p=0n;for(let i=1;i<=n;i=inc(i)){const t=S(q,M(2n,BigInt(i)));tick("compare",t,0n);if(t>0n)p=A(p,M(M(rd(f,i),t),Q(scale,BigInt(i))))}if(!eq(actual,p))ok=false}return ok}
  function run(which,i,d,available){arm=which;phase="setup";const f=seed(N),st=build(f,N,D);let box={st};const before=dump(st);observePayload(st);const start=total;let error=null,published=false;phase="edit";
    try{if(which==="baseline"){remaining=available;edit(box.st,i,d,N,D);published=true}
    else if(which==="reservation"){tick("preflight",i,N,available);const needed=5+7*(N-i+1);tick("reserve",needed,available);if(available!==null&&available<needed)throw Error("reservation refused");remaining=null;edit(box.st,i,d,N,D);published=true}
    else {remaining=available;const staged={a:copyArray(st.a),b:copyArray(st.b)};edit(staged,i,d,N,D);tick("publish");box.st=staged;published=true}
    }catch(e){error=e.message;if(!["injected meter cap","reservation refused"].includes(error))throw e}finally{remaining=null}
    const editUnits=total-start;phase="validation";const after=dump(box.st), unchanged=before===after;tick("compare-serialized",before.length,after.length);const truth=copyArray(f);if(published)wr(truth,i,A(rd(truth,i),d));const valid=validate(box.st,truth,N,D);
    let recovery=null;if(!published&&unchanged){phase="recovery";edit(box.st,i,1n,N,D);const expected=copyArray(f);wr(expected,i,A(rd(expected,i),1n));recovery=validate(box.st,expected,N,D);}
    if((published&&!valid)||(!published&&unchanged&&(!valid||!recovery))||(!published&&!unchanged&&which!=="baseline"))throw Error("unexpected mismatch "+which+" "+available);
    return {available,published,error,unchanged,valid,recovery,editUnits};
  }
  // First bounded N16 checkpoint: first-position increment +1, all three normal paths and all refusal cut points.
  // 3*~300 cases * conservative 1000 named operations/case < 900k; global cap remains authoritative.
  // Actual stage overlap conservatively bounded by two states and a partial copy; retained/peak serialization sampled separately.
  for(const which of ["baseline","reservation","staged"]){const normal=run(which,1,1n,null);const limit=normal.editUnits;const cutMax=which==="reservation"?limit-2:limit;const batchBound=(cutMax+1)*1800;arm=which;phase="preflight";tick("batch-preflight",batchBound,cap-total);guard(batchBound<=cap-total);const rows=[];for(let k=0;k<=cutMax;k++)rows.push(run(which,1,1n,k));records.push({which,normal,cutMax,rows});}
  // Separate original N64 zero-state fault witness; same original edit tick sequence, no new full N64 matrix.
  arm="original-witness";phase="setup";const n=64,scale64=scale(n),z=alloc(n+1),st=build(z,n,scale64);const a0=st.a[1],b0=st.b[1];let fault=null;phase="edit";remaining=8;try{edit(st,1,1n,n,scale64)}catch(e){fault=e.message}remaining=null;phase="validation";const witness={fault,aChanged:!eq(a0,st.a[1]),bChanged:!eq(b0,st.b[1]),aAfter:String(st.a[1]),bAfter:String(st.b[1])};guard(witness.aChanged&&!witness.bChanged&&fault==="injected meter cap");
  return {N,cap,total,maxBits,summedWidth:Object.values(widths).reduce((a,b)=>a+b,0),armCosts,counts,widths,sampledSerializedBytes:peak,stagePeakConservativeBytes:2*(2*(N+1)*2470+128),records,witness,limitations:["N16 first-position +1 only; midpoint/last and -1/0 remain","reservation capacity compared to named edit ticks; preflight/reservation bookkeeping separately charged, no non-meter exception guarantee","staged copy/publish logical event only; sampled committed payload and conservative two-state serialized overlap, not native memory","oracle uses independently accumulated integer numerator on shared exact scale rather than reduced fractions","global cap charged on all named operations; instrumentation itself and host overhead not counted"]};
}
try { console.log(JSON.stringify(experiment(),null,2)); } catch(e) { console.log(JSON.stringify({error:String(e)})); }
