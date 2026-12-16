// Replay checkpoint. Initial classification separately executed; charge included in cumulative ledger.
function run(){
 const counts={};let spent=0;function charge(k,n=1){if(spent+n>10000000-81540)throw Error("cap");spent+=n;counts[k]=(counts[k]||0)+n}
 const out=[];
 for(let t=0;t<256;t++){
  const g=w=>(t>>w&1)?1:-1; const adj=Array.from({length:8},()=>[]);
  for(let w=0;w<8;w++){charge("graph-build",1);let q=g(w)>0?1:0;adj[2*(w>>1)+q].push({v:2*(w&3)+(1-q),w})}
  const color=Array(8).fill(0),dp=Array(8).fill(0),nodes=[],edges=[];let cyc=null;
  function dfs(u){charge("vertex-visit");color[u]=1;nodes.push(u);for(const e of adj[u]){charge("edge-visit");if(color[e.v]===1){let k=nodes.indexOf(e.v);cyc=edges.slice(k).concat(e.w);return}if(!color[e.v]){edges.push(e.w);dfs(e.v);edges.pop();if(cyc)return}dp[u]=Math.max(dp[u],1+dp[e.v])}nodes.pop();color[u]=2}
  for(let u=0;u<8&&!cyc;u++)if(!color[u])dfs(u);
  let B=null,period=null;if(cyc){period=cyc.map(w=>w>>2);for(let j=0;j<cyc.length;j++){charge("cycle-replay",4);let w=4*period[j]+2*period[(j+1)%period.length]+period[(j+2)%period.length];if(w!==cyc[j]||g(w)===g(cyc[(j+1)%cyc.length]))throw Error("cycle mismatch "+t)}}else B=Math.max(...dp);
  let coeff=[],res={};for(let mask=0;mask<8;mask++){let sum=0;for(let w=0;w<8;w++){charge("Walsh-sign-product-and-sum",4);let z=1;for(let b=0;b<3;b++)if(mask>>b&1)z*=w>>(2-b)&1?1:-1;sum+=z*g(w)}coeff.push(sum);if(mask){let k=0,sh=mask;while(!(sh&1)){charge("orbit-normalize");sh>>=1;k++}charge("orbit-residue");res[sh]=(res[sh]||0)+(k%2?-sum:sum)}}
  let exact=Object.values(res).every(v=>v===0);let x=[g(0),2*g(1)-g(0),2*g(6)-g(7),g(7)];let fail=[];for(let w=0;w<8;w++){charge("exact-field-row-replay",3);if(x[w>>1]+x[w&3]!==2*g(w))fail.push(w)}if(exact!==(fail.length===0)||exact&&cyc)throw Error("exact mismatch "+t);
  out.push({t,B,cycle:cyc,period,walsh8:coeff,residues8:res,exact,x2:exact?x:null,exactFailedRows:fail});
 }
 const f=out.filter(x=>x.B!==null).sort((a,b)=>b.B-a.B||a.t-b.t);
 const {t,B}=f[0],g=w=>(t>>w&1)?1:-1;const trials=[];
 function solve(w,a){
  const lo=Math.min(-1,a-1),hi=Math.max(1,a+w-1),N=1<<w,V=2*N;
  const rows=[],edges=[];function word(z,start,len){return z>>(hi-start-len+1)&((1<<len)-1)}
  for(let z=0;z<1<<(hi-lo+1);z++){charge("C-row-construction",4);const l=word(z,a-1,w),r=word(z,a,w),c=g(word(z,-1,3));let i=rows.length;rows.push({z,l,r,c});const q=c===1?1:0;edges.push({u:2*l+1-q,v:2*r+q,i},{u:2*r+1-q,v:2*l+q,i})}
  let d=Array(V).fill(0),pred=Array(V).fill(-1),last=-1,rounds=0;for(let pass=0;pass<V;pass++){rounds++;last=-1;for(let k=0;k<edges.length;k++){charge("C-relaxation",2);let {u,v}=edges[k];if(d[v]<d[u]+1){charge("C-update",2);d[v]=d[u]+1;pred[v]=k;last=v}}if(last===-1)break}
  if(last!==-1){let v=last;for(let k=0;k<V;k++){charge("C-dual-trace");v=edges[pred[v]].u}const start=v,cycle=[];do{charge("C-dual-trace");const e=edges[pred[v]];cycle.push(e.i);v=e.u;if(cycle.length>V)throw Error("bad cycle")}while(v!==start);let co=Array(N).fill(0);for(let i of cycle){charge("C-dual-verify",2);const {l,r,c}=rows[i];co[l]+=c;co[r]+=c}if(co.some(x=>x!==0)||cycle.length===0)throw Error("bad dual");return {w,a,lo,hi,rounds,rows:rows.length,dual:cycle.map(i=>rows[i].z),rhs:cycle.length}}
  let x2=Array.from({length:N},(_,i)=>d[2*i+1]-d[2*i]);let min=Infinity;for(let {l,r,c} of rows){charge("C-primal-verify",3);let z=c*(x2[l]+x2[r]);if(z<2)throw Error("bad primal");min=Math.min(min,z)}return {w,a,lo,hi,rounds,rows:rows.length,x2,minMargin2:min,tableBytes:JSON.stringify(x2).length}
 }
 let C=null; outer:for(let w=2;w<=Math.min(8,B+2);w++)for(let a=2-w;a<=0;a++){let r=solve(w,a);trials.push(r);if(r.x2){C=r;break outer}}
 if(!C)throw Error("no C");
 // Independently apply bonds, using all fixed-window g calls rather than adaptive early acquisition.
 function evalBond(read,i,arm){
  let raw=0,sites=new Set();function bit(j){raw++;charge(arm+"-raw-read");sites.add(j);return read(j)}
  function lab(j){charge(arm+"-lookup");return g(4*bit(j-1)+2*bit(j)+bit(j+1))}
  let x2;if(arm==="C"){let k=0;for(let j=C.a;j<C.a+C.w;j++){charge("C-index-arithmetic");k=2*k+bit(i+j)}charge("C-lookup");x2=C.x2[k]}
  else {let l=Array.from({length:B},(_,j)=>lab(i-j)),L=1;while(L<B){charge(arm+"-run-compare");if(l[L]===l[L-1])break;L++}
  if(arm==="A"){let r=Array.from({length:B},(_,j)=>lab(i+1+j)),R=1;while(R<B){charge("A-run-compare");if(r[R]===r[R-1])break;R++}charge("A-bond-arithmetic",3);x2=l[0]*L+r[0]*R}else{charge("B-bond-arithmetic",2);x2=2*l[0]*L}}
  let s0=2*bit(i)-1,s1=2*bit(i+1)-1;charge(arm+"-endpoint-arithmetic",4);let J2=x2*s0*s1;return {J2,raw,unique:sites.size}
 }
 let seed=0x52454544;function rand(){charge("fixture-prng",3);seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 const led=[];for(let n of [64,256,1024])for(let type of ["random","minus","plus","alternating"]){let bits=Array.from({length:n},(_,i)=>type==="random"?rand()&1:type==="minus"?0:type==="plus"?1:i&1);let read=j=>bits[(j%n+n)%n];for(let arm of ["A","B","C"]){let bs=Array.from({length:n},(_,i)=>evalBond(read,i,arm));let margin=Infinity,maxAbs=0;for(let i=0;i<n;i++){charge(arm+"-sign-field-verify",8);let f=g(4*read(i-1)+2*read(i)+read(i+1))*(2*read(i)-1),h2=bs[(i+n-1)%n].J2*(2*read(i-1)-1)+bs[i].J2*(2*read(i+1)-1);if(f*h2<2)throw Error("field mismatch");margin=Math.min(margin,f*h2);maxAbs=Math.max(maxAbs,Math.abs(bs[i].J2))}led.push({n,type,arm,raw:bs.reduce((s,b)=>s+b.raw,0),uniqueSum:bs.reduce((s,b)=>s+b.unique,0),minMargin2:margin,maxAbsJ2:maxAbs})}}
 return {counts,spent,rows:out,first:{t,B,trials,C,ledger:led,footprints:{A:[-B,B+1],B:[-B,1],C:[C.a,C.a+C.w-1]}},next:f[1].t,priorClassificationCharge:81540};
}
console.log(JSON.stringify(run(),null,2));
