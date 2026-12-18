"use strict";
const experiment = function experiment(){
 const N=16, cap=3000000, widthCap=8192, payloadCap=128*1024*1024;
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


 // Causal rule: direct until past-only signed service excess pays current conversion price.
 // The shadow is explicitly charged, not part of the deployed representation.
 // Conversion quote is a priced dry run on current direct state, with a structural unit count:
 // decode direct: guard+alloc+copy; Fenwick build: header+arrays+weight+tree propagation.
 const result=[], order=["S","E","S","E"];
 const zero=()=>({units:0,width:0});
 function addCost(a,b){a.units+=b.units;a.width+=b.width}
 function measured(fn){const a=cost(),out=fn();return {out,cost:delta(a,cost())}}
 function preflight(label,limit){phase="preflight";tick("preflight",limit,cap-total);guard(cap-total>=limit,"insufficient bound "+label)}
 function event(t,p){let j=t%32; if(order[p]==="E"&&j%2===0){let i=1+((37*t+11)%N),d=BigInt(((13*t+7)%9)-4);tick("event",t,i,d);return {type:"edit",i,d}}let num=BigInt(1+((53*t+9)%(2*N+2)));tick("event",t,num);return {type:"query",num}}
 function serve(st,e){return e.type==="edit"?edit(st,e.i,e.d):query(st,e.num,2n)}
 function chargeAcc(excess,a,b,tariff){tick("estimator-sub",a[tariff],b[tariff]);const d=a[tariff]-b[tariff];outputWidth("estimator-sub",d);tick("estimator-add",excess,d);const n=excess+d;outputWidth("estimator-add",n);return n}
 for(const tariff of ["units","width"]){
   preflight("policy cold",100000);
   let truth=f.slice(), t=0, excess=0, history=[], queries=0, coeffChecks=0, peakBytes=0;
   const totals={cold:zero(),service:zero(),conversion:zero(),verify:zero(),estimator:zero()};
   const overheadStart=cost();
   phase="policy-cold";let m=measured(()=>build("direct",f)),st=m.out;addCost(totals.cold,m.cost);
   phase="policy-verify";m=measured(()=>same(decode(st),truth));addCost(totals.verify,m.cost);coeffChecks+=N;
   phase="estimator-build";m=measured(()=>build("fenwick",f));let shadow=m.out;addCost(totals.estimator,m.cost);
   phase="estimator-validation";m=measured(()=>same(decode(shadow),truth));addCost(totals.estimator,m.cost);
   peakBytes=Math.max(peakBytes,bytes(st)+bytes(shadow)+bytes(truth));
   for(let p=0;p<4;p++){
     preflight("policy phase "+p,300000);
     const row={phase:p,kind:null,excessBefore:excess,quote:null,switch:false,service:zero(),verification:zero(),conversion:zero(),estimator:zero(),results:[]};
     if(p>0){
       if(st.kind==="direct"){
         phase="estimator-quote";
         const q=measured(()=>convert(st,"fenwick"));addCost(row.estimator,q.cost);
         // Structural expression is exact for this fixed N, shape and implementation.
         phase="estimator-bound";let b=measured(()=>{const n=BigInt(N),allocCost=A(1n,M(2n,A(n,1n)));let z=A(A(2n,allocCost),M(3n,n));z=A(z,A(3n,M(2n,allocCost)));z=A(z,M(10n,n));let edges=0n;for(let i=1;i<=N;i=plus(i,1)){let j=plus(i,low(i));tick("compare",j,N);if(j<=N)edges=A(edges,1n)}return A(z,M(8n,edges))});addCost(row.estimator,b.cost);
         phase="estimator-decision";let d=measured(()=>{guard(cmp(BigInt(q.cost.units),b.out),"structural quote mismatch");tick("compare",excess,q.cost[tariff]);return excess>=q.cost[tariff]});addCost(row.estimator,d.cost);
         row.quote={cost:q.cost,structuralUnits:String(b.out),pastExcess:excess};peakBytes=Math.max(peakBytes,q.out.peak+bytes(shadow)+bytes(truth));
         if(d.out){phase="policy-conversion";let a=measured(()=>convert(st,"fenwick"));addCost(row.conversion,a.cost);st=a.out.st;row.switch=true;shadow=null;peakBytes=Math.max(peakBytes,a.out.peak+bytes(truth));}
       }
       phase="policy-boundary-verify";let v=measured(()=>same(decode(st),truth));addCost(row.verification,v.cost);coeffChecks+=N;
     }
     row.kind=st.kind;
     for(let j=0;j<32;j++,t=plus(t,1)){
       phase="event-generation";const e=event(t,p);
       phase="policy-service";const s=measured(()=>serve(st,e));addCost(row.service,s.cost);
       if(shadow){
         phase="estimator-service";const h=measured(()=>serve(shadow,e));addCost(row.estimator,h.cost);
         phase="estimator-accumulate";const d=measured(()=>chargeAcc(excess,s.cost,h.cost,tariff));excess=d.out;addCost(row.estimator,d.cost);
         if(e.type==="query"){phase="estimator-validation";const v=measured(()=>eqFrac(s.out,h.out));addCost(row.estimator,v.cost);}
       }
       phase="policy-oracle";const v=measured(()=>{if(e.type==="edit")wr(truth,e.i,A(rd(truth,e.i),e.d));else{eqFrac(s.out,oracle(truth,e.num,2n));queries++;row.results.push({t,value:s.out.map(String)})}});addCost(row.verification,v.cost);
       peakBytes=Math.max(peakBytes,bytes(st)+bytes(truth)+(shadow?bytes(shadow):0));
     }
     phase="policy-boundary-verify";let v=measured(()=>same(decode(st),truth));addCost(row.verification,v.cost);coeffChecks+=N;
     if(shadow){phase="estimator-validation";v=measured(()=>same(decode(shadow),truth));addCost(row.estimator,v.cost);}
     row.excessAfter=excess;row.bytes=bytes(st);
     for(const k of ["service","conversion","estimator"])addCost(totals[k],row[k]);addCost(totals.verify,row.verification);
     history.push(row);
   }
   const all=zero();for(const c of Object.values(totals))addCost(all,c);
   result.push({tariff,history,totals,all,queries,coeffChecks,peakModeledBytes:peakBytes,finalTruth:truth.map(String),actualPolicyLedger:delta(overheadStart,cost())});
 }
 return {N,scale:String(D),order,cap,envelope,counts,widths,phases,total,totalWidth:cost().width,maxBits,result,limitations:"Two separately run tariff policies. The quote is an exact priced dry-run structural count plus measured width, not a universal bound. All shadow startup, service, decision and explicit validation are priced. Event generation, scale and common setup are in experimental meter but excluded from route totals as in prior matrix; native loop, field/array allocation, serialization and instrumentation not comprehensively priced. Peak is modeled persistent overlap, not actual heap."};
};
console.log(JSON.stringify(experiment(),null,2));
