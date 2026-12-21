function replay(){
  const CAP=250000; let total=0, counts={A:0,B:0,C:0,audit:0}, peakRecords=0;
  const charge=(arm,n=1)=>{if(total+n>CAP)throw Error("reservation exhausted");total+=n;counts[arm]+=n};
  const key=c=>c.join(",");
  const add=(c,a,b)=>{c[2*a+b]++;};
  const wordCounts=w=>{let c=[0,0,0,0];for(let i=1;i<w.length;i++){charge("A");add(c,+w[i-1],+w[i]);}return c};
  function rawWords(n,k,f,l){let words=[];for(let i=0;i<2**n;i++){charge("A");let w=n?i.toString(2).padStart(n,"0"):"";let sum=0;for(let b of w){charge("A");sum+=+b}charge("A",3);if(sum===k&&(f===null||(n>0&&+w[0]===f))&&(l===null||(n>0&&+w[n-1]===l)))words.push(w)}return words}
  function raw(blocks){let ws=[""];for(let [n,k,f,l] of blocks){let b=rawWords(n,k,f,l), next=[];for(let u of ws)for(let v of b){charge("A");next.push(u+v)}peakRecords=Math.max(peakRecords,ws.length+b.length+next.length);ws=next}
    let out=new Map;for(let w of ws){let c=wordCounts(w);charge("A");out.set(key(c),{c,w})}return out}
  function dpBlock(n,k,f,l,arm){
    if(n===0){charge(arm);return f===null&&l===null?[{z:0,o:0,f:null,l:null,c:[0,0,0,0],w:""}]:[]}
    let states=[{z:0,o:0,f:null,l:null,c:[0,0,0,0],w:""}];
    for(let i=0;i<n;i++){let next=new Map;for(let s of states)for(let b=0;b<2;b++){charge(arm,4);let z=s.z+(b===0?1:0),o=s.o+b;if(z>n-k||o>k||(i===0&&f!==null&&b!==f)||(i===n-1&&l!==null&&b!==l))continue;let c=s.c.slice();if(i){charge(arm);add(c,s.l,b)}let first=i?s.f:b;charge(arm,2);next.set([z,o,first,b,...c].join(","),{z,o,f:first,l:b,c,w:s.w+b})}peakRecords=Math.max(peakRecords,states.length+next.size);states=[...next.values()]}return states}
  function dp(blocks,arm){let states=[{f:null,l:null,c:[0,0,0,0],w:""}];for(let [n,k,f,l] of blocks){let b=dpBlock(n,k,f,l,arm),next=new Map;for(let u of states)for(let v of b){charge(arm,6);let c=u.c.map((x,i)=>x+v.c[i]);if(u.l!==null&&v.f!==null){charge(arm);add(c,u.l,v.f)}let ff=u.f??v.f,ll=v.l??u.l;next.set([ff,ll,...c].join(","),{f:ff,l:ll,c,w:u.w+v.w})}peakRecords=Math.max(peakRecords,states.length+b.length+next.size);states=[...next.values()]}let out=new Map;for(let s of states){charge(arm);out.set(key(s.c),s)}return out}
  const power=x=>{let p=1n;for(let i=0;i<x;i++){charge("audit");p*=BigInt(x)}return p};
  function ratio(c){let a=power(c[0]+c[1]),b=power(c[2]+c[3]);charge("audit",2);let n=a*b,d=1n;for(let x of c){d*=power(x);charge("audit")}return [n,d]}
  function cmp(a,b){charge("audit",3);let x=a[0]*b[1],y=b[0]*a[1];return x<y?-1:x>y?1:0}
  function extrema(m,N){if(!m.size||N===0)return null;let lo=null,hi=null;for(let s of m.values()){let r=ratio(s.c);if(!lo||cmp(r,lo.r)<0)lo={r,w:s.w,c:s.c};if(!hi||cmp(r,hi.r)>0)hi={r,w:s.w,c:s.c}}return {lo,hi}}
  function view(x){return x?Object.fromEntries(["lo","hi"].map(k=>[k,{ratio:x[k].r.map(String),word:x[k].w,matrix:x[k].c}])):null}
  function compatible(w,blocks,c){let pos=0,cc=[0,0,0,0];for(let [n,k,f,l] of blocks){let seg=w.slice(pos,pos+n),ones=0;for(let b of seg){charge("audit");ones+=+b}charge("audit",4);if(seg.length!==n||ones!==k||(f!==null&&(!n||+seg[0]!==f))||(l!==null&&(!n||+seg[n-1]!==l)))return false;pos+=n}for(let i=1;i<w.length;i++){charge("audit");add(cc,+w[i-1],+w[i])}charge("audit",2);return pos===w.length&&key(cc)===key(c)}
  function check(blocks,baseSet,baseExt){let annotated=blocks.some(x=>x[2]!==null||x[3]!==null),a=raw(blocks),b=dp(blocks,annotated?"C":"B"),N=Math.max(0,blocks.reduce((s,x)=>s+x[0],0)-1);charge("audit");if(a.size!==b.size)throw Error("size mismatch "+JSON.stringify(blocks));for(let [k,s] of b){charge("audit",2);if(!a.has(k)||(baseSet&&!baseSet.has(k))||!compatible(s.w,blocks,s.c))throw Error("matrix or witness mismatch "+JSON.stringify(blocks))}let ea=extrema(a,N),eb=extrema(b,N);if(ea&&(!eb||cmp(ea.lo.r,eb.lo.r)||cmp(ea.hi.r,eb.hi.r)))throw Error("extrema mismatch");if(eb&&baseExt&&(cmp(eb.lo.r,baseExt.lo.r)<0||cmp(eb.hi.r,baseExt.hi.r)>0))throw Error("endpoint widened extrema");return {a,b,e:eb,N}}
  let cases=0, feasible=0, infeasible=0, undefinedEntropy=0, narrowing=0, setNarrow=0, fullEndpointAmbiguous=0, witnesses={},coverage={single:0,pair:0}, baseCases=0;
  const anns=[null,0,1];function annotations(h,i=0,acc=[],out=[]){if(i===h.length){out.push(acc);return out}for(let f of anns)for(let l of anns){charge("audit");annotations(h,i+1,[...acc,[...h[i],f,l]],out)}return out}
  function batch(h,kind){let base=h.map(x=>[...x,null,null]);let r=check(base,null,null);baseCases++;for(let bs of annotations(h)){let isBase=bs.every(x=>x[2]===null&&x[3]===null);let q=isBase?r:check(bs,r.b,r.e);cases++;coverage[kind]++;if(!q.b.size){infeasible++;continue}feasible++;if(q.N===0){undefinedEntropy++;continue}if(q.e&&cmp(q.e.lo.r,q.e.hi.r)<0){let w={blocks:bs,extrema:view(q.e)};if(isBase&&!witnesses.ambiguous)witnesses.ambiguous=w;if(bs.every(x=>x[0]===0||(x[2]!==null&&x[3]!==null))){fullEndpointAmbiguous++;if(!witnesses.fullEndpointAmbiguous)witnesses.fullEndpointAmbiguous=w}}if(!isBase&&q.b.size<r.b.size){setNarrow++;if(q.e&&r.e&&(cmp(q.e.lo.r,r.e.lo.r)>0||cmp(q.e.hi.r,r.e.hi.r)<0)){narrowing++;if(!witnesses.narrowed)witnesses.narrowed={blocks:bs,before:view(r.e),after:view(q.e)}}}}}
  for(let n=0;n<=6;n++)for(let k=0;k<=n;k++)batch([[n,k]],"single");
  let small=[[0,0],[1,0],[1,1]];for(let a of small)for(let b of small)batch([a,b],"pair");
  return {cases,coverage,baseCases,feasible,infeasible,undefinedEntropy,narrowing,setNarrow,fullEndpointAmbiguous,witnesses,counts,total,peakRecords,cap:CAP};
}
console.log(JSON.stringify(replay(),null,2));
