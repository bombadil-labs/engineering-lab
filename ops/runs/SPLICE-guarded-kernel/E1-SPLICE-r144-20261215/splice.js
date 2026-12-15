function experiment(){
  const mod=(a,L)=>(a%L+L)%L, bit=(x,i)=>Number((x>>BigInt(i))&1n), full=L=>(1n<<BigInt(L))-1n;
  const assert=(v,m)=>{if(!v)throw Error(m)};
  const counters=()=>({reads:0,writes:0,guardReads:0,materializations:0,variate:0,randomWords:0,conditionalScans:0,labelUpdates:0,compressed:0,raw:0,noise:0,reentry:0});
  function material(r,L,c){if(c)c.materializations++;let x=0n;for(let j=0;j<r.k;j++){x|=1n<<BigInt(mod(r.a+2*j,L));if(c)c.writes++;}return x}
  function guard(x,L,c){let prev=bit(x,L-2),k=0,a=0,starts=0;if(c)c.guardReads++;for(let j=0;j<L;j++){let i=2*j%L,b=bit(x,i);if(c)c.guardReads++;k+=b;if(b&&!prev){a=i;starts++}prev=b}return k===0||k===L?{a:0,k}:starts===1?{a,k}:null}
  function next(r,L,left,right){let k=r.k-1+left+right;return k===0||k===L?{a:0,k}:{a:mod(r.a+1-2*left,L),k}}
  function baselineNum(x,i,L,P){let l=bit(x,mod(i-1,L)),r=bit(x,mod(i+1,L)),b=bit(x,i);return l===r?4*l:b?P:4-P}
  let terms=0,rows=0,roundtrips=0,groups=[],twoStep=[];
  function oracle(x,L,P,E){let n=1<<L,den=128n,out=[];let probs=Array.from({length:L},(_,i)=>BigInt(4*E+(32-2*E)*baselineNum(x,i,L,P)));for(let y=0;y<n;y++){let w=1n;for(let i=0;i<L;i++)w*=y&(1<<i)?probs[i]:den-probs[i];out.push(w);terms++}return out}
  function guarded(x,L,P,E){let n=1<<L,r=guard(x,L),out=Array(n).fill(0n);if(!r){
      // independently compose probabilities by summing the two latent baseline bits at each site
      let w0=[],w1=[];for(let i=0;i<L;i++){let b=baselineNum(x,i,L,P);w0.push(BigInt((4-b)*(32-E)+b*E));w1.push(BigInt((4-b)*E+b*(32-E)))}
      out[0]=1n;for(let i=0;i<L;i++){for(let j=0;j<(1<<i);j++){let w=out[j];out[j]=w*w0[i];out[j+(1<<i)]=w*w1[i];terms+=2}}return out}
    let branches=[];if(r.k===0||r.k===L)branches.push([x,4n**BigInt(L)]);else{let q=r.k<=L/2?4-P:P;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let w=BigInt((a?q:4-q)*(b?q:4-q))*4n**BigInt(L-2);branches.push([material(next(r,L,a,b),L),w])}}
    let zero=BigInt(32-E)**BigInt(L),den=32n**BigInt(L),noise=[];let sum=0n;for(let m=1;m<n;m++){let j=m.toString(2).replace(/0/g,"").length,w=BigInt(E)**BigInt(j)*BigInt(32-E)**BigInt(L-j);noise.push([BigInt(m),w]);sum+=w}assert(sum===den-zero,"conditional normalization");
    for(let [z,w] of branches){out[Number(z)]+=w*zero;terms++;if(sum)for(let [m,v] of noise){ // P(nonzero)*P(mask|nonzero) cancels exactly to v/den
      out[Number(z^m)]+=w*v;terms++}}
    return out
  }
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  for(let L of [3,5,7]){let n=1<<L,valid=new Map();for(let k=0;k<=L;k++)for(let a=0;a<(k===0||k===L?1:L);a++){let r={a,k};valid.set(Number(material(r,L)),r)}
    for(let x=0;x<n;x++){let r=guard(BigInt(x),L);assert(!!r===valid.has(x),"guard classification");if(r){assert(material(r,L)===BigInt(x),"roundtrip");roundtrips++}}
    for(let P of [1,2,3])for(let E of [0,1,8]){let A=[],B=[];for(let x=0;x<n;x++){let a=oracle(BigInt(x),L,P,E),b=guarded(BigInt(x),L,P,E);assert(same(a,b),`row ${L},${P},${E},${x}`);assert(a.reduce((s,w)=>s+w,0n)===128n**BigInt(L),"row sum");A.push(a);B.push(b);rows++}
      groups.push({L,P,E,rows:n,guarded:valid.size});
      if(L===5&&P===1&&E===1){for(let x of [1,3]){assert(x===1?valid.has(x):!valid.has(x),"two-step fixture");let compose=M=>Array.from({length:n},(_,y)=>M[x].reduce((s,w,z)=>{terms++;return s+w*M[z][y]},0n));assert(same(compose(A),compose(B)),"two-step");twoStep.push(x)}}
    }
  }
  function widthRow(x){let r=oracle(BigInt(x),7,1,0),w=Array(8).fill(0n);for(let i=0;i<r.length;i++)w[i.toString(2).replace(/0/g,"").length]+=r[i];return w.map(String)}
  let negative={width3:widthRow(3),width5:widthRow(5),singletonLabelDifference:!same(oracle(1n,7,1,0),oracle(2n,7,1,0))};assert(negative.width3[0]!==negative.width5[0]&&negative.singletonLabelDifference,"negative controls");
  function rng(seed,c){let s=seed>>>0;function word(){s^=s<<13;s^=s>>>17;s^=s<<5;c.randomWords++;return BigInt(s>>>0)}return function below(d){assert(d>0n,"rng denominator");if(d===1n)return 0n;c.variate++;let bits=(d-1n).toString(2).length,m=(1n<<BigInt(bits))-1n;for(;;){let x=0n;for(let i=0;i<bits;i+=32)x=(x<<32n)|word();x&=m;if(x<d)return x}}}
  function setup(L,eN,eD){let d=BigInt(eD),q=d-BigInt(eN),den=d**BigInt(L),zero=q**BigInt(L),w=[];for(let i=0;i<L;i++)w.push(q**BigInt(i)*BigInt(eN)*d**BigInt(L-i-1));assert(w.reduce((a,b)=>a+b,0n)===den-zero,"first flip weights");return {d,zero,den,w,nonzero:den-zero,bitLengths:[den.toString(2).length,zero.toString(2).length],setupWeightCount:w.length}}
  function rawStep(x,L,P,eN,eD,draw,c){let z=0n;for(let i=0;i<L;i++){c.reads+=3;let b=baselineNum(x,i,L,P),v=b===4?1:b===0?0:draw(4n)<BigInt(b)?1:0;if(eN&&draw(BigInt(eD))<BigInt(eN))v^=1;if(v)z|=1n<<BigInt(i);c.writes++}return z}
  function trajectory(L,P,eN,eD,seed,start,fast){
    let c=counters(),draw=rng(seed,c),x=start,r=fast?guard(x,L,c):null,cache=fast?setup(L,eN,eD):null;
    for(let t=0;t<256;t++){if(!fast||!r){c.raw++;x=rawStep(x,L,P,eN,eD,draw,c);if(fast){r=guard(x,L,c);if(r)c.reentry++}continue}
      c.compressed++;if(r.k>0&&r.k<L){let q=r.k<=L/2?4-P:P;r=next(r,L,Number(draw(4n)<BigInt(q)),Number(draw(4n)<BigInt(q)));c.labelUpdates++}
      if(cache.nonzero&&draw(cache.den)>=cache.zero){c.noise++;x=material(r,L,c);let v=draw(cache.nonzero),i=0;while(v>=cache.w[i]){v-=cache.w[i];i++;c.conditionalScans++}c.conditionalScans++;x^=1n<<BigInt(i);c.writes++;for(let j=i+1;j<L;j++){if(draw(cache.d)<BigInt(eN)){x^=1n<<BigInt(j);c.writes++}}r=guard(x,L,c);if(r)c.reentry++}
    }
    return {c,cache:cache?{bitLengths:cache.bitLengths,setupWeightCount:cache.setupWeightCount}:null,final:r?{kind:"interval",...r}:{kind:"raw",mask:String(x)}}
  }
  let trajectories=[],agg={};
  for(let L of [15,31,63]){let invalid=0n;for(let j=0;j<L;j+=2)invalid|=1n<<BigInt(2*j%L);assert(!guard(invalid,L),"invalid trajectory fixture");for(let P of [1,2,3])for(let [name,eN,eD] of [["zero",0,1],["rare",1,32*L],["high",1,4]])for(let [startName,x] of [["singleton",1n],["alternatingStride",invalid]])for(let seed of [17,29]){
    let raw=trajectory(L,P,eN,eD,seed,x,false),fast=trajectory(L,P,eN,eD,seed,x,true);trajectories.push({L,P,name,startName,seed,raw,fast});let k=`${L}/${name}`,a=agg[k]??={cases:0,raw:counters(),fast:counters(),setupMaxBits:0};a.cases++;for(let n of Object.keys(raw.c)){a.raw[n]+=raw.c[n];a.fast[n]+=fast.c[n]}a.setupMaxBits=Math.max(a.setupMaxBits,...fast.cache.bitLengths);
  }}
  let logical=0;for(let a of Object.values(agg))for(let c of [a.raw,a.fast])logical+=c.reads+c.writes+c.guardReads+c.conditionalScans+c.labelUpdates;assert(terms<=2000000&&logical<=10000000&&trajectories.length*512<=55296,"resource ceiling");
  return {rows,roundtrips,terms,twoStep,groups,negative,trajectories,agg,logical,steps:trajectories.length*512,notes:"Integer exact labelled rows; seeded xorshift32 rejection sampler implements intended rational choices under ideal uniform-word model, actual PRNG is deterministic and not a proof of random independence. Logical counters exclude BigInt machine-word costs; setup cached per trajectory. No timing/RSS."}
}
console.log(JSON.stringify(experiment(),null,2));
