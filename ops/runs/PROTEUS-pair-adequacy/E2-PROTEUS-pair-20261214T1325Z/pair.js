function experiment(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const G=1.5522414956406942,om=Math.hypot(Math.PI/2,.05),w=.4;
 const words=Array.from({length:16},(_,n)=>Array.from({length:4},(_,i)=>n&(1<<(3-i))?-1:1));
 const name=a=>a.map(v=>v===1?"A":"B").join(""),target=a=>2*Number(a[0]===a[3])+Number(a[1]===a[2]);
 const P=(t,g,o)=>{if(t<=0)return 0;const d=Math.sqrt(o*o-g*g);return (1-Math.exp(-g*t)*(Math.cos(d*t)+g*Math.sin(d*t)/d))/(o*o)};
 const cfg0={g:.05,f:1,s:[0,0,0,0],r:[0,0],reset:[0,0],noise:[0,0]};
 function coeff(c,j){const T=[1.5,4.5][j]+c.r[j],g=c.g,o=c.f*om,d=Math.sqrt(o*o-g*g),u=T+.25;
  const a=c.s.map((v,i)=>(P(T-i-v,g,o)-P(T-i-v-w,g,o))/w);
  return {a,b:Math.exp(-g*u)*((Math.cos(d*u)+g*Math.sin(d*u)/d)*c.reset[0]+Math.sin(d*u)/d*c.reset[1])+c.noise[j]*.02*G}}
 function obs(a,cs){return cs.map(c=>c.b+a.reduce((s,x,i)=>s+x*c.a[i],0))}
 const q=(x,b)=>Math.max(0,Math.min(2**b-1,Math.floor((x+4)*2**b/8)));
 const protocols=[2,4,6].flatMap(B=>[{id:`single-${B}`,bits:B,reads:1},{id:`pair-${B}`,bits:B,reads:2}]);
 const code=(v,p)=>p.reads===1?[q(v[1],p.bits)]:v.map(x=>q(x,p.bits/2));
 const margin=(v,p)=>{const b=p.bits/p.reads,step=8/2**b;return Math.min(...(p.reads===1?[v[1]]:v).map(x=>{const k=q(x,b),lo=k===0?-Infinity:-4+k*step,hi=k===2**b-1?Infinity:-4+(k+1)*step;return Math.min(x-lo,hi-x)}))};
 const nominal=protocols.map(p=>({p,buckets:{},rows:[],witness:null})), corners=protocols.map(p=>({p,buckets:{},witness:null,rows:0}));
 function collect(group,a,v,c,save){for(const z of group){const k=code(v,z.p).join(","),l=target(a),m=margin(v,z.p);const b=z.buckets[k]??(z.buckets[k]={});const row={word:name(a),label:l,values:v,config:c,margin:m};if(!b[l]||m>b[l].margin)b[l]=row;if(save)z.rows.push({word:row.word,label:l,values:v,code:k});else z.rows++}}
 let cs=[coeff(cfg0,0),coeff(cfg0,1)];for(const a of words)collect(nominal,a,obs(a,cs),cfg0,true);
 const signs=(n,j,v)=>n&(1<<j)?v:-v;
 let configurations=0;
 for(const g of [.04,.06])for(const f of [.99,1.01])for(let s=0;s<16;s++)for(let r=0;r<4;r++)for(let a=0;a<4;a++)for(let n=0;n<4;n++){
   const c={g,f,s:Array.from({length:4},(_,i)=>signs(s,i,.02)),r:[signs(r,0,.02),signs(r,1,.02)],reset:[signs(a,0,.005),signs(a,1,.005)],noise:[signs(n,0,1),signs(n,1,1)]};
   assert(1+c.s[1]+w<1.5+c.r[0]&&1.5+c.r[0]<2+c.s[2],"early ordering");assert(3+c.s[3]+w<4.5+c.r[1],"late ordering");
   cs=[coeff(c,0),coeff(c,1)];for(const word of words)collect(corners,word,obs(word,cs),c,false);configurations++;
 }
 // Directed fixed-point intervals with exact integer arithmetic. 100-term Taylor sums,
 // |x|<=8, with remainder <= 10^-30 (checked below by rational integer inequality).
 const S=10n**30n, floor=(a,b)=>{assert(b>0n,"positive denominator");return a>=0n?a/b:-((-a+b-1n)/b)},ceil=(a,b)=>-floor(-a,b);
 const I=x=>{let s=String(x),neg=s[0]==="-";if(neg)s=s.slice(1);let [a,b=""]=s.split(".");assert(b.length<=30,"decimal precision");const n=BigInt(a+b.padEnd(30,"0"))*(neg?-1n:1n);return[n,n]};
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], neg=a=>[-a[1],-a[0]], sub=(a,b)=>add(a,neg(b));
 const mul=(a,b)=>{let z=a.flatMap(x=>b.map(y=>x*y));let lo=z.reduce((a,b)=>a<b?a:b),hi=z.reduce((a,b)=>a>b?a:b);return[floor(lo,S),ceil(hi,S)]};
 const div=(a,b)=>{assert(b[0]>0n,"interval divisor");let lows=[],highs=[];for(const x of a)for(const y of b){lows.push(floor(x*S,y));highs.push(ceil(x*S,y))}return[lows.reduce((a,b)=>a<b?a:b),highs.reduce((a,b)=>a>b?a:b)]};
 const isqrt=n=>{assert(n>=0n,"sqrt nonnegative");if(n<2n)return n;let x=1n<<BigInt(Math.ceil(n.toString(2).length/2));for(;;){let y=(x+n/x)/2n;if(y>=x)return x;x=y}};
 const sqrt=a=>{let l=isqrt(a[0]*S),u=isqrt(a[1]*S);return[l,u*u===a[1]*S?u:u+1n]};
 let fact=1n;for(let k=1n;k<=101n;k++)fact*=k;
 // exp remainder <= e^8 *8^101/101! < 3^8*8^101/101!; sin/cos remainder bounded by same.
 assert(3n**8n*8n**101n*S<fact,"Taylor remainder");
 function series(x,kind){assert(x[0]>=-8n*S&&x[1]<=8n*S,"Taylor domain");let v=I(kind==="sin"?0:1),t=I(1);
   if(kind==="exp"){for(let k=1;k<=100;k++){t=div(mul(t,x),I(k));v=add(v,t)}}
   else {v=I(0);for(let k=0;k<=100;k++){if(k>0)t=div(mul(t,x),I(k));if(kind==="sin"&&k%2===1)v=add(v,k%4===1?t:neg(t));if(kind==="cos"&&k%2===0)v=add(v,k%4===0?t:neg(t))}}
   return[v[0]-1n,v[1]+1n]}
 const pi=[3141592653589793238462643383279n,3141592653589793238462643383280n]; // 30 fractional digits
 const halfpi=div(pi,I(2)),om2=add(mul(halfpi,halfpi),I("0.0025"));
 const show=a=>a.map(x=>Number(x)/Number(S)); // display only, exact code uses integers
 function rigorous(row){
  const c=row.config,a=row.word.split("").map(x=>x==="A"?1:-1),g=I(c.g),o2=mul(om2,mul(I(c.f),I(c.f))),d=sqrt(sub(o2,mul(g,g)));
  function p(t){if(t[1]<=0n)return I(0);assert(t[0]>=0n,"age");const ph=mul(d,t),e=series(neg(mul(g,t)),"exp"),sn=series(ph,"sin"),co=series(ph,"cos");
   return div(sub(I(1),mul(e,add(co,div(mul(g,sn),d)))),o2)}
  const vals=[0,1].map(j=>{const T=add(I(j===0?1.5:4.5),I(c.r[j]));let x=I(0);
   for(let i=0;i<4;i++){const age=sub(sub(T,I(i)),I(c.s[i])),wi=div(sub(p(age),p(sub(age,I("0.4")))),I("0.4"));x=add(x,mul(I(a[i]),wi))}
   const u=add(T,I("0.25")),ph=mul(d,u),e=series(neg(mul(g,u)),"exp"),sn=series(ph,"sin"),co=series(ph,"cos");
   x=add(x,mul(e,add(mul(add(co,div(mul(g,sn),d)),I(c.reset[0])),mul(div(sn,d),I(c.reset[1])))));
   return add(x,mul(mul(I(c.noise[j]),I("0.02")),I("1.5522414956406942")))});
  return vals;
 }
 const qi=(x,b)=>{const f=v=>{let k=floor((v+4n*S)*(2n**BigInt(b)),8n*S);return Number(k<0n?0n:k>=2n**BigInt(b)?2n**BigInt(b)-1n:k)};return f(x[0])===f(x[1])?f(x[0]):null};
 const certify=(row,p)=>{const vals=rigorous(row),b=p.bits/p.reads,parts=(p.reads===1?[vals[1]]:vals).map(v=>qi(v,b));return {code:parts.some(x=>x===null)?null:parts.join(","),intervals:vals.map(v=>v.map(String)),display:vals.map(show)}};
 function summarize(z,nom){
  const keys=Object.keys(z.buckets), conflicts=keys.filter(k=>Object.keys(z.buckets[k]).length>1);
  let best=null;for(const k of conflicts){const rs=Object.values(z.buckets[k]);for(let i=0;i<rs.length;i++)for(let j=0;j<i;j++){let m=Math.min(rs[i].margin,rs[j].margin);if(!best||m>best.m)best={k,m,rows:[rs[i],rs[j]]}}}
  if(best){best.certificates=best.rows.map(r=>certify(r,z.p));assert(best.certificates.every(c=>c.code===best.k),"rigorous witness code "+z.p.id)}
  const out={protocol:z.p,occupied:keys.length,conflicting:conflicts.length,labelsByCode:Object.fromEntries(keys.map(k=>[k,Object.keys(z.buckets[k]).map(Number)])),witness:best};
  if(nom){out.rows=z.rows.map(row=>{const c=certify({word:row.word,config:cfg0},z.p);return {...row,exactCode:c.code,intervals:c.intervals}});out.allNominalCodesCertified=out.rows.every(r=>r.exactCode===r.code)}else out.rows=z.rows;
  return out;
 }
 const result={configurations,cornerWordRows:configurations*16,nominal:nominal.map(z=>summarize(z,true)),corners:corners.map(z=>summarize(z,false)),digital:{acquiredBits:4,memory:"store first two signs until partners arrive",comparisons:2,labels:[...new Set(words.map(target))],correct:words.length},intervalScale:S.toString(),notes:"corner rows are shared two-read configurations; single-read rows repeat irrelevant early jitter/noise. Point certificates are not coverage of continuous nuisance domain."};
 assert(result.nominal.every(z=>z.allNominalCodesCertified),"nominal exact codes");return result;
}
console.log(JSON.stringify(experiment(),null,2));
