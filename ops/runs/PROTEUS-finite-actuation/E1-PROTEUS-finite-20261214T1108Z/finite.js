// Frozen finite-actuation experiment. node finite.js > results.json
function run(){
const G=1.5522414956406942,theta=1.192782905408122,om=Math.hypot(Math.PI/2,.05), widths=[.02,.04,.08,.10,.20,.40],words=Array.from({length:16},(_,n)=>Array.from({length:4},(_,i)=>n&(1<<(3-i))?-1:1)), target=[1,-1,-1,1];
const label=a=>a.every((v,i)=>v===target[i])?1:-1, name=a=>a.map(x=>x===1?'A':'B').join('');
const h=(t,g,o)=>{if(t<=0)return 0;const d=Math.sqrt(o*o-g*g);return Math.exp(-g*t)*Math.sin(d*t)/d};
const P=(t,g,o)=>{t=Math.max(0,t);const d=Math.sqrt(o*o-g*g);return (1-Math.exp(-g*t)*(Math.cos(d*t)+g*Math.sin(d*t)/d))/(o*o)};
const state=(t,a,s,w,g,o)=>{let x=0,v=0;for(let i=0;i<4;i++){x+=a[i]*(P(t-s[i],g,o)-P(t-s[i]-w,g,o))/w;v+=a[i]*(h(t-s[i],g,o)-h(t-s[i]-w,g,o))/w}return [x,v]};
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const absReset=(T,g,o)=>{const u=T+.25,d=Math.sqrt(o*o-g*g);return .005*Math.exp(-g*u)*(Math.abs(Math.cos(d*u)+g*Math.sin(d*u)/d)+Math.abs(Math.sin(d*u)/d))};
function mechanical(a,s,w,g,o,T,n){let positive=0,negative=0;for(let i=0;i<4;i++)for(let k=0;k<n;k++){let t=s[i]+w*(k+.5)/n;let v=state(t,a,s,w,g,o)[1],p=a[i]*v/n;positive+=Math.max(p,0);negative+=Math.min(p,0)}let [x,v]=state(T,a,s,w,g,o);return {positive,negative,readEnergy:(v*v+o*o*x*x)/2}}
function gcd(a,b){if(a<0n)a=-a;while(b){let t=a%b;a=b;b=t}return a}
function Q(n,d=1n){n=BigInt(n);d=BigInt(d);if(d<0n){n=-n;d=-d}let g=gcd(n,d);return [n/g,d/g]}
const add=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]), neg=a=>Q(-a[0],a[1]),sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>Q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>Q(a[0]*b[1],a[1]*b[0]), lt=(a,b)=>a[0]*b[1]<b[0]*a[1],num=a=>Number(a[0])/Number(a[1]);
const sum=xs=>xs.reduce(add,Q(0)), rational=x=>Q(Math.round(x*1000000),1000000), pilo=Q(314159,100000),pihi=Q(314160,100000), noise=Q(2,100),slo=Q(707106,1000000),shi=Q(707107,1000000);
function expB(x,n){let v=Q(1),t=Q(1);for(let k=1;k<=n;k++){t=div(mul(t,neg(x)),Q(k));v=add(v,t)}return v}
function sinB(x,n){let v=x,t=x;for(let k=1;k<=n;k++){t=div(mul(t,neg(mul(x,x))),Q((2*k)*(2*k+1)));v=add(v,t)}return v}
function assert(b,m){if(!b)throw Error(m)}
assert(lt(mul(slo,slo),Q(1,2))&&lt(Q(1,2),mul(shi,shi)),'sqrt half bracket');
const dl=Q(1554,1000),du=Q(1588,1000),gl=Q(4,100),gu=Q(6,100),dnoml=div(pilo,Q(2)),dnomu=div(pihi,Q(2)),gnom=Q(5,100);
const omnoml2=add(mul(dnoml,dnoml),mul(gnom,gnom)),omnomu2=add(mul(dnomu,dnomu),mul(gnom,gnom));
assert(lt(mul(dl,dl),sub(mul(Q(9801,10000),omnoml2),mul(gu,gu)))&&lt(sub(mul(Q(10201,10000),omnomu2),mul(gl,gl)),mul(du,du)),'damped frequency enclosure');
const M=Q(172,100),reset=Q(6,1000);
assert(lt(add(add(du,div(mul(gu,gu),dl)),mul(Q(2),gu)),M),'second derivative bound');
assert(lt(mul(Q(25,1000000),add(Q(1),div(Q(1),mul(dl,dl)))),mul(reset,reset)),'reset energy enclosure');
let nlo=[],nhi=[];for(let i=0;i<4;i++){let age=Q(9-2*i,2),arg=mul(gnom,age);nlo.push(div(mul(slo,expB(arg,5)),dnomu));nhi.push(div(mul(shi,expB(arg,6)),dnoml))}
assert(nlo.slice(1).every(v=>lt(nhi[0],v)),'oldest nominal weight weakest');
let tl=sum(nlo.slice(1)),tu=sum(nhi.slice(1)),Gu=sum(nhi);
// Enclose the literal frozen decimal threshold and gain too, rather than assuming exact rounding.
const tf=Q(1192782905408122n,1000000000000000n),gf=Q(15522414956406942n,10000000000000000n);
assert(lt(tl,tf)&&lt(tf,tu)&&lt(gf,Gu),'frozen decimals enclosed');
function certificate(w,centered){
 let wr=rational(w),shift=centered?Q(0):div(wr,Q(2)),err=div(mul(M,mul(wr,wr)),Q(24));let worst=null,who=null,cells=0;
 for(let gi=0;gi<4;gi++)for(let di=0;di<8;di++)for(let ri=0;ri<4;ri++){
  const g0=Q(40+5*gi,1000),g1=Q(45+5*gi,1000),d0=add(dl,mul(sub(du,dl),Q(di,8))),d1=add(dl,mul(sub(du,dl),Q(di+1,8))),r0=Q(-20+10*ri,1000),r1=Q(-10+10*ri,1000);
  let lo=[],hi=[];
  for(let i=0;i<4;i++){
   const age=sub(Q(9-2*i,2),shift),a0=add(age,sub(r0,Q(2,100))),a1=add(age,add(r1,Q(2,100))),b0=mul(d0,a0),b1=mul(d1,a1);let z0,z1;
   if(i===0){z0=sub(b0,mul(Q(2),pihi));z1=sub(b1,mul(Q(2),pilo))}
   if(i===1){z0=sub(mul(Q(2),pilo),b1);z1=sub(mul(Q(2),pihi),b0)}
   if(i===2){z0=sub(b0,pihi);z1=sub(b1,pilo)}
   if(i===3){z0=sub(pilo,b1);z1=sub(pihi,b0)}
   assert(lt(Q(0),z0)&&lt(z1,div(pilo,Q(2)))&&lt(mul(g1,a1),Q(1)),'phase/exp interval');
   let l=sub(div(mul(expB(mul(g1,a1),5),sinB(z0,3)),d1),err),u=add(div(mul(expB(mul(g0,a0),6),sinB(z1,2)),d0),err);
   assert(lt(Q(0),l),'fixed sign finite average');lo.push(l);hi.push(u)
  }
  let bounds=[sub(sum(lo),tu),...lo.map((v,i)=>sub(add(tl,v),sum(hi.filter((_,j)=>i!==j))))];
  for(let i=0;i<5;i++){let v=sub(sub(bounds[i],mul(noise,Gu)),reset);if(worst===null||lt(v,worst)){worst=v;who={gi,di,ri,case:i===0?'ABBA':'flip '+(i-1)}}}cells++;
 }
 let scaled=worst[0]*1000000n,floor=scaled/worst[1];if(scaled<0n&&scaled%worst[1]!==0n)floor--;
 return {cells,lower:Number(floor)/1e6,positive:lt(Q(0),worst),limitingCell:who,midpointRemainder:num(err),resetBound:num(reset)}
}
let rows=[];
for(const w of widths)for(const centered of [true,false]){
 const nominalStarts=[0,1,2,3].map(i=>i-(centered?w/2:0));let nominal=Infinity,corner=Infinity,cornerReset=Infinity,witness=null,witnessReset=null,maxPos=[0,0],maxRead=0,maxNeg=0,quadError=[0,0],maxWorkDiff=0;
 for(const a of words){let x=state(4.5,a,nominalStarts,w,.05,om)[0];nominal=Math.min(nominal,label(a)*(x-theta));let m1=mechanical(a,nominalStarts,w,.05,om,4.5,64),m2=mechanical(a,nominalStarts,w,.05,om,4.5,128);maxPos[0]=Math.max(maxPos[0],m1.positive);maxPos[1]=Math.max(maxPos[1],m2.positive);maxWorkDiff=Math.max(maxWorkDiff,Math.abs(m1.positive-m2.positive));maxRead=Math.max(maxRead,m2.readEnergy);maxNeg=Math.max(maxNeg,-m2.negative)}
 for(const g of [.04,.06])for(const o of [.99*om,1.01*om])for(let mask=0;mask<32;mask++){
  let T=4.5+(mask&16?.02:-.02),s=nominalStarts.map((v,i)=>v+(mask&(1<<i)?.02:-.02));assert(s[0]>-.25&&s[3]+w<T,'pulse order');
  const weights=s.map(v=>(P(T-v,g,o)-P(T-v-w,g,o))/w);
  for(let k=0;k<4;k++)for(const [j,n] of [[0,64],[1,128]]){let q=0;for(let z=0;z<n;z++)q+=h(T-s[k]-w*(z+.5)/n,g,o)/n;quadError[j]=Math.max(quadError[j],Math.abs(q-weights[k]))}
  for(const a of words){let x=dot(a,weights),m=label(a)*(x-theta)-.02*G,mr=m-absReset(T,g,o);if(m<corner){corner=m;witness={word:name(a),g,o,T,s,x}}if(mr<cornerReset){cornerReset=mr;witnessReset={word:name(a),g,o,T,s,x,resetWorstAbs:absReset(T,g,o)}}}
 }
 rows.push({width:w,mode:centered?'centered':'causal',force:1/w,advance:centered?w/2:0,nominalMargin:nominal,cornerNoiseMargin:corner,cornerNoiseResetMargin:cornerReset,witness,witnessReset,quadratureError:quadError,maxNominalPositiveWork:maxPos,maxWorkRefinementDifference:maxWorkDiff,maxNominalNegativeWorkMagnitude:maxNeg,maxNominalReadEnergy:maxRead,certificate:certificate(w,centered)})
}
return {nominalThresholdBounds:[num(tl),num(tu)],gainBounds:[num(sum(nlo)),num(Gu)],rows,checks:{words:16,cornerScores:12*128*16,certificateCells:12*128,allPulseOrder:true,quadratureSubdivisions:[64,128],workSubdivisions:[64,128]}}
}
console.log(JSON.stringify(run(),null,2));
