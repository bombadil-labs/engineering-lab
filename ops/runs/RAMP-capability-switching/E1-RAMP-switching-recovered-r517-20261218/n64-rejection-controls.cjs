"use strict";
const experiment = function experiment(){
 const N=64, cap=500000, widthCap=8192, payloadCap=128*1024*1024;
 const counts={}, widths={}, phases={}, records=[];let phase="preflight",total=0,maxBits=0;
 const bits=x=>typeof x==="bigint"?(x<0n?-x:x).toString(2).length:typeof x==="number"&&Number.isSafeInteger(x)?Math.abs(x).toString(2).length:0;
 function tick(k,...xs){if(total>=cap)throw Error("checkpoint meter cap");let w=0;for(const x of xs){let b=bits(x);if(b>widthCap)throw Error("width cap");maxBits=Math.max(maxBits,b);w+=b}total++;counts[k]=(counts[k]||0)+1;widths[k]=(widths[k]||0)+w;const p=phases[phase]??(phases[phase]={units:0,width:0});p.units++;p.width+=w}
 function outputWidth(k,c){const w=bits(c);if(w>widthCap)throw Error("unexpected output width");maxBits=Math.max(maxBits,w);widths[k]+=w;phases[phase].width+=w}
 const op=(k,a,b)=>{const ba=bits(a),bb=bits(b);const bound=k==="mul"?ba+bb:k==="add"||k==="sub"?Math.max(ba,bb)+1:ba;if(bound>widthCap)throw Error("conservative width preflight");tick(k,a,b);let c;switch(k){case "add":c=a+b;break;case "sub":c=a-b;break;case "mul":c=a*b;break;case "div":c=a/b;break;case "mod":c=a%b;break;default:throw Error(k)}outputWidth(k,c);return c};
 const A=(a,b)=>op("add",a,b),S=(a,b)=>op("sub",a,b),M=(a,b)=>op("mul",a,b),Q=(a,b)=>op("div",a,b),R=(a,b)=>op("mod",a,b);
 function cmp(a,b){tick("compare",a,b);return a===b}
 function guard(ok,msg){tick("branch");if(!ok)throw Error(msg)}
 function rd(a,i){tick("index-read",i);const v=a[i];outputWidth("index-read",v);return v}
 function wr(a,i,v){tick("index-write",i,v);a[i]=v}
 function gcd(a,b){tick("gcd",a,b);if(a<0n)a=-a;if(b<0n)b=-b;while(!cmp(b,0n)){const t=R(a,b);a=b;b=t}return a}
 function frac(a,b){const g=gcd(a,b);return [Q(a,g),Q(b,g)]}
 const dump=s=>JSON.stringify(s,(_,v)=>typeof v==="bigint"?v.toString():v);
 const bytes=s=>dump(s).length;
 const cost=()=>({units:total,width:Object.values(widths).reduce((a,b)=>a+b,0)});
 const delta=(a,b)=>({units:b.units-a.units,width:b.width-a.width});
 function low(i){tick("index-lowbit",i);const j=i&-i;outputWidth("index-lowbit",j);return j}
 function plus(i,j){tick("index-add",i,j);const k=i+j;outputWidth("index-add",k);return k}
 function minus(i,j){tick("index-sub",i,j);const k=i-j;outputWidth("index-sub",k);return k}
 function alloc(n){tick("allocation",n);const a=[];for(let i=0;i<n;i=plus(i,1))wr(a,i,0n);return a}
 // Broad conservative checkpoint envelope: 3* (N+1) entries per full state, < 24 simultaneous arrays of N+1 entries,
 // each <=8192 bits, decimal serialization <=2468 characters per integer + delimiter. Explicit payload model only.
 const envelope=24*(N+1)*2470+65536;tick("preflight",N,envelope,payloadCap);guard(envelope<payloadCap,"payload preflight");
 tick("preflight",400000,cap-total);guard(cap-total>=400000,"control phase bound");
 let D=1n;for(let i=1;i<=N;i=plus(i,1)){let n=BigInt(i);D=M(Q(D,gcd(D,n)),n)}
 const kinds=["direct","prefix","fenwick"];function known(k){return kinds.includes(k)||k==="moments"}
 function inputIndex(i){guard(Number.isInteger(i)&&i>=1&&i<=N,"index")}
 function incrementValue(d){guard(typeof d==="bigint","increment")}
 function arg(num,den){guard(typeof num==="bigint"&&typeof den==="bigint"&&num>=0n&&(den===1n||den===2n),"query");return Q(M(2n,num),den)}
 function weight(i){return Q(D,BigInt(i))}
 function build(kind,f){guard(known(kind),"kind");guard(f.length===N+1,"coefficient length");const st={kind,N,D};tick("construction",N);if(kind==="direct"){st.f=alloc(N+1);for(let i=1;i<=N;i=plus(i,1))wr(st.f,i,rd(f,i));return st}if(kind==="moments"){let a=0n,b=0n;for(let i=1;i<=N;i=plus(i,1)){const x=rd(f,i);a=A(a,M(weight(i),x));b=A(b,x)}st.a=a;st.b=b;return st}st.a=alloc(N+1);st.b=alloc(N+1);for(let i=1;i<=N;i=plus(i,1)){const x=rd(f,i);wr(st.a,i,M(weight(i),x));wr(st.b,i,x)}if(kind==="prefix"){for(let i=1;i<=N;i=plus(i,1)){wr(st.a,i,A(rd(st.a,i),rd(st.a,i-1)));wr(st.b,i,A(rd(st.b,i),rd(st.b,i-1)))}}else{for(let i=1;i<=N;i=plus(i,1)){let j=plus(i,low(i));tick("compare",j,N);if(j<=N){wr(st.a,j,A(rd(st.a,j),rd(st.a,i)));wr(st.b,j,A(rd(st.b,j),rd(st.b,i)))}}}return st}
 function sums(st,k){tick("dispatch");if(st.kind==="moments"){guard(k===N,"historical query");tick("field-read",st.a,st.b);return [st.a,st.b]}if(st.kind==="direct"){let a=0n,b=0n;for(let i=1;i<=k;i=plus(i,1)){const x=rd(st.f,i);a=A(a,M(weight(i),x));b=A(b,x)}return [a,b]}if(st.kind==="prefix")return [rd(st.a,k),rd(st.b,k)];let a=0n,b=0n;for(let i=k;i>0;i=minus(i,low(i))){a=A(a,rd(st.a,i));b=A(b,rd(st.b,i))}return [a,b]}
 function query(st,num,den=1n){let q=arg(num,den),floor=Q(q,2n);tick("compare",floor,N);let k=floor>BigInt(N)?N:Number(floor);let [a,b]=sums(st,k);return frac(S(M(q,a),M(M(2n,D),b)),M(2n,D))}
 function edit(st,i,d){inputIndex(i);incrementValue(d);tick("dispatch");if(st.kind==="direct"){wr(st.f,i,A(rd(st.f,i),d));return}let w=M(weight(i),d);if(st.kind==="moments"){tick("field-read",st.a,st.b);st.a=A(st.a,w);st.b=A(st.b,d);tick("field-write",st.a,st.b);return}for(let j=i;j<=N;j=plus(j,st.kind==="prefix"?1:low(j))){wr(st.a,j,A(rd(st.a,j),w));wr(st.b,j,A(rd(st.b,j),d))}}
 function decode(st){guard(st.kind!=="moments","inverse unavailable");let f=alloc(N+1);if(st.kind==="direct"){for(let i=1;i<=N;i=plus(i,1))wr(f,i,rd(st.f,i));return f}let pa=0n,pb=0n;for(let i=1;i<=N;i=plus(i,1)){let [a,b]=sums(st,i),v=S(b,pb);guard(cmp(S(a,pa),M(weight(i),v)),"inconsistent pair");wr(f,i,v);pa=a;pb=b}return f}
 function same(a,b){guard(a.length===b.length,"length");for(let i=0;i<a.length;i=plus(i,1))guard(cmp(rd(a,i),rd(b,i)),"coefficient mismatch")}
 function importState(raw){guard(raw!==null&&typeof raw==="object"&&known(raw.kind)&&raw.N===N&&raw.D===D,"state header/scale");const k=raw.kind;if(k==="moments"){guard(typeof raw.a==="bigint"&&typeof raw.b==="bigint","moment shape");return {kind:k,N,D,a:raw.a,b:raw.b}}let fields=k==="direct"?["f"]:["a","b"];let st={kind:k,N,D};for(const key of fields){let a=raw[key];guard(Array.isArray(a)&&a.length===N+1,"state shape");let copy=alloc(N+1);for(let i=0;i<=N;i=plus(i,1)){let x=rd(a,i);guard(typeof x==="bigint"&&bits(x)<=widthCap,"state element");wr(copy,i,x)}guard(cmp(rd(copy,0),0n),"zero sentinel");st[key]=copy}decode(st);return st}
 function convert(st,k){guard(kinds.includes(k)&&kinds.includes(st.kind),"unsupported conversion");if(st.kind===k)return {st,stay:true,peak:bytes(st)};let f=decode(st),out=build(k,f);return {st:out,stay:false,peak:bytes(st)+bytes(f)+bytes(out)}}
 function oracle(f,num,den){let p=0n,q=1n;for(let i=1;i<=N;i=plus(i,1)){let j=M(BigInt(i),den);tick("compare",num,j);if(num>j){let a=M(rd(f,i),S(num,j));p=A(M(p,j),M(a,q));q=M(q,j);[p,q]=frac(p,q)}}return [p,q]}
 function eqFrac(a,b){guard(cmp(a[0],b[0])&&cmp(a[1],b[1]),"rational mismatch")}
 function reject(label,st,fn){const before=dump(st);let err=null;try{fn()}catch(e){err=e.message}guard(err!==null,"expected rejection");guard(before===dump(st),"rejection mutated source");records.push({label,error:err,unchanged:true})}
 const f=alloc(N+1);for(let i=1;i<=N;i=plus(i,1))wr(f,i,S(R(A(M(17n,BigInt(i)),3n),11n),5n));

 // N64 rejection and positive-neighbor controls only. No frozen workload replay.
 function expect(label,st,expected,fn){const before=dump(st);let err=null;try{fn()}catch(e){err=e.message}guard(err===expected,"unexpected refusal: "+label+" "+err);guard(before===dump(st),"rejection mutated input");records.push({label,error:err,unchanged:true})}
 const states={};let positiveImports=0,coeffChecks=0,queryChecks=0;
 phase="control-build";for(const k of kinds)states[k]=build(k,f);
 phase="negative-controls";
 for(const k of kinds){
  const st=states[k],key=k==="direct"?"f":"a";
  expect(k+": N+1",st,"index",()=>edit(st,N+1,1n));
  expect(k+": zero index",st,"index",()=>edit(st,0,1n));
  expect(k+": negative index",st,"index",()=>edit(st,-1,1n));
  expect(k+": fractional index",st,"index",()=>edit(st,1.5,1n));
  expect(k+": fractional delta",st,"increment",()=>edit(st,1,0.5));
  expect(k+": negative X",st,"query",()=>query(st,-1n));
  expect(k+": denominator 3",st,"query",()=>query(st,1n,3n));
  expect(k+": denominator 0",st,"query",()=>query(st,1n,0n));
  expect(k+": unsupported target",st,"unsupported conversion",()=>convert(st,"moments"));
  const bads=[["wrong scale",{...st,D:A(D,1n)},"state header/scale"],["wrong N",{...st,N:N+1},"state header/scale"],["malformed storage",{...st,[key]:[0n]},"state shape"]];
  let sentinel=st[key].slice();sentinel[0]=1n;bads.push(["bad sentinel",{...st,[key]:sentinel},"zero sentinel"]);
  let elem=st[key].slice();elem[N]=1;bads.push(["wrong element type",{...st,[key]:elem},"state element"]);
  for(const [label,raw,reason] of bads)expect(k+": "+label,raw,reason,()=>importState(raw));
 }
 for(const k of ["prefix","fenwick"]){const st=states[k],a=st.a.slice();a[1]=A(a[1],1n);const raw={...st,a};expect(k+": inconsistent pair",raw,"inconsistent pair",()=>importState(raw))}
 phase="positive-neighbors";
 for(const k of kinds){let st=importState(states[k]);positiveImports++;same(decode(st),f);coeffChecks+=N;let truth=f.slice();edit(st,N,3n);wr(truth,N,A(rd(truth,N),3n));same(decode(st),truth);coeffChecks+=N;eqFrac(query(st,BigInt(N+1)),oracle(truth,BigInt(N+1),1n));queryChecks++}
 phase="lost-capability";let z=alloc(N+1),w=z.slice();wr(w,1,1n);wr(w,2,-4n);wr(w,3,3n);let mz=build("moments",z),mw=build("moments",w);guard(cmp(mz.a,mw.a)&&cmp(mz.b,mw.b),"late moments differ");
 const r2=oracle(w,2n,1n);eqFrac(r2,[1n,1n]);eqFrac(oracle(z,2n,1n),[0n,1n]);queryChecks+=2;
 expect("moments: historical query",mw,"historical query",()=>query(mw,2n));
 expect("moments: immediately below boundary",mw,"historical query",()=>query(mw,BigInt(2*N-1),2n));
 expect("moments: reconstruct",mw,"inverse unavailable",()=>decode(mw));
 expect("moments: upgrade",mw,"unsupported conversion",()=>convert(mw,"direct"));
 expect("moments: invalid index",mw,"index",()=>edit(mw,N+1,1n));
 const malformed={...mw,a:0};expect("moments: malformed import",malformed,"moment shape",()=>importState(malformed));
 for(const x of [BigInt(N),BigInt(N+1)]){eqFrac(query(mz,x),query(mw,x));eqFrac(query(mw,x),oracle(w,x,1n));queryChecks+=2}
 edit(mw,3,2n);edit(mz,3,2n);wr(w,3,A(rd(w,3),2n));wr(z,3,A(rd(z,3),2n));eqFrac(query(mw,BigInt(N+1)),oracle(w,BigInt(N+1),1n));eqFrac(query(mz,BigInt(N+1)),oracle(z,BigInt(N+1),1n));eqFrac(query(mw,BigInt(N+1)),query(mz,BigInt(N+1)));queryChecks+=3;
 return {N,scale:D.toString(),cap,envelope,counts,widths,phases,total,totalWidth:cost().width,maxBits,positiveImports,coeffChecks,queryChecks,rejections:records,lateCollision:{R2:r2.map(String),originalMoments:["0","0"],afterSameKnownIndexIncrement:[String(mw.a),String(mw.b)]}};
};
console.log(JSON.stringify(experiment(),null,2));
