function reconstruction(){
 const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 const spin=(x,v)=>((x>>v)&1)?-1:1;
 const energy=(x,e)=>e.reduce((a,[u,v,w])=>a+w*spin(x,u)*spin(x,v),0);
 const subsets=d=>{let a=[];for(let s=d;;s=(s-1)&d){a.push(s);if(!s)break}return a};
 const choose=(n,k)=>{if(k<0||k>n||k%1)return 0;let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v};
 function graph(n,edges,d){
  const adj=Array.from({length:n},()=>[]);let ae=edges.filter(([u,v])=>((d>>u)&1)&&((d>>v)&1));
  for(let i=0;i<ae.length;i++){let[u,v]=ae[i];adj[u].push([v,i]);adj[v].push([u,i]);}
  if(adj.some(a=>a.length>2))throw Error("degree exceeds 2");
  let comps=[],seen=new Set();
  for(let i=0;i<n;i++)if(((d>>i)&1)&&!seen.has(i)){
   let vs=[i],es=new Set();seen.add(i);
   for(let k=0;k<vs.length;k++)for(let[v,j]of adj[vs[k]]){es.add(j);if(!seen.has(v)){seen.add(v);vs.push(v)}}
   comps.push({root:i,vs,cycle:es.size===vs.length,es:[...es]});
  }
  if(comps.filter(c=>c.cycle).length>1)throw Error("multiple cycles outside scope");
  return {ae,adj,comps,cyc:new Set(comps.find(c=>c.cycle)?.es??[])};
 }
 function compile(n,edges,x,d){
  let {ae,adj,comps,cyc}=graph(n,edges,d);
  let k=energy(x,ae), memo=new Map();
  function count(i,r,p){
   let key=[i,r,p].join(",");
   if(memo.has(key))return memo.get(key);
   let v;
   if(i===ae.length)v=(r===0&&p===1)?1:0;
   else {let w=ae[i][2];v=count(i+1,r-w,p)+count(i+1,r+w,cyc.has(i)?-p:p);}
   memo.set(key,v);return v;
  }
  let edgeCount=count(0,k,1), rootCount=2**comps.length,Z=edgeCount*rootCount;
  function unrank(rank){
   let er=Math.floor(rank/rootCount), roots=rank%rootCount, z=[],rem=k,p=1;
   for(let i=0;i<ae.length;i++){
    let w=ae[i][2],plus=count(i+1,rem-w,p);
    if(er<plus){z.push(1);rem-=w;}
    else {er-=plus;z.push(-1);rem+=w;if(cyc.has(i))p=-p;}
   }
   if(er!==0||rem!==0||p!==1)throw Error("terminal rank mismatch");
   let v=new Map();
   comps.forEach((c,i)=>{v.set(c.root,spin(roots,i));let queue=[c.root];
    for(let h=0;h<queue.length;h++){let u=queue[h];for(let [w,j]of adj[u]){
     let sw=v.get(u)*z[j];if(v.has(w)){if(v.get(w)!==sw)throw Error("cycle lift contradiction");}
     else{v.set(w,sw);queue.push(w);}
    }}
   });
   let t=0;for(let[u,s]of v)if(s===-1)t|=1<<u;return t;
  }
  function rank(t){
   let rr=0;comps.forEach((c,i)=>{if(spin(t,c.root)===-1)rr|=1<<i;});
   let er=0,rem=k,p=1;
   for(let i=0;i<ae.length;i++){let [u,v,w]=ae[i],z=spin(t,u)*spin(t,v);
    if(z<0){er+=count(i+1,rem-w,p);rem+=w;if(cyc.has(i))p=-p;}else rem-=w;
   }
   if(rem||p!==1)throw Error("rank called outside shell");
   return er*rootCount+rr;
  }
  let unit=null;
  if(ae.every(e=>Math.abs(e[2])===1)){
   let neg=(ae.length-k)/2;
   let parityOk=!cyc.size||((neg%2===0?1:-1)===ae.reduce((p,e)=>p*Math.sign(e[2]),1));
   unit=parityOk?choose(ae.length,neg)*rootCount:0;
  }
  return {Z,rank,unrank,unit,states:memo.size,components:comps.length,active:ae.length,K:k};
 }
 let totals={fixtures:0,oracleCandidates:0,ranks:0,unitChecks:0,geometryStrict:0,reverseChecks:0,maxDPStates:0,guards:0}, examples=[];
 function check(n,e,x,d,label){
  let y=x^d,base=energy(x,e)+energy(y,e), oracle=new Set(),geo=new Set();
  let c=compile(n,e,x,d);
  for(let m of subsets(d)){
   totals.oracleCandidates++;
   if(energy(x^m,e)+energy(y^m,e)===base)oracle.add((x^m)&d);
   if(e.every(([u,v])=>!((d>>u)&1)||!((d>>v)&1)||(((m>>u)^(m>>v))&1)===0))geo.add((x^m)&d);
  }
  if(c.Z!==oracle.size||c.Z===0)throw Error("oracle count mismatch "+label);
  if(c.unit!==null){totals.unitChecks++;if(c.unit!==c.Z)throw Error("binomial mismatch "+label);}
  let seen=new Set();
  for(let r=0;r<c.Z;r++){
   let t=c.unrank(r);totals.ranks++;
   if(seen.has(t)||!oracle.has(t)||c.rank(t)!==r)throw Error("rank mismatch "+label);
   seen.add(t);let m=(x&d)^t,xx=x^m,yy=y^m;
   if((xx^yy)!==d||energy(xx,e)+energy(yy,e)!==base||((xx^x)&~d)||((yy^y)&~d))throw Error("reversal invariants "+label);
   let rev=compile(n,e,xx,d);totals.reverseChecks++;
   if(rev.Z!==c.Z||rev.unrank(rev.rank(x&d))!==(x&d))throw Error("reverse support/count "+label);
  }
  totals.fixtures++;if(c.Z>geo.size)totals.geometryStrict++;totals.maxDPStates=Math.max(totals.maxDPStates,c.states);
  if(label==="first"||label.startsWith("n4"))examples.push({label,n,d,x,K:c.K,active:c.active,components:c.components,Z:c.Z,geometry:geo.size,acceptance:`${c.Z}/${2**pop(d)}`,absolute:[...seen].sort((a,b)=>a-b)});
 }
 function edges(n,cycle,regime){
  let e=[];for(let i=0;i<n-1;i++)e.push([i,i+1]);if(cycle)e.push([0,n-1]);e.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  return e.map(([u,v],i)=>[u,v,regime===0?(i%2?-1:1):regime===1?(i%2?-1:1)*(1+i%3):2**i]);
 }
 check(6,edges(6,false,0),0,7,"first");
 for(let d of [0,1,15])check(4,[[0,1,1]],0,d,"n4-single-edge-"+d);
 for(let d of [0,1,15])check(4,edges(4,false,0),0,d,"n4-path-"+d);
 for(let n of [6,8]){
  let full=(1<<n)-1, even=0;for(let i=0;i<n;i+=2)even|=1<<i;
  let ds=[...new Set([0,1,full,even,(1<<(n>>1))-1,3|(3<<(n-2))])];
  let xs=[...new Set([0,even,Math.floor(full/3),0x9e37&full])];
  for(let cyc of [false,true])for(let reg of [0,1,2])for(let d of ds)for(let x of xs)check(n,edges(n,cyc,reg),x,d,`${n}/${cyc}/${reg}/${d}/${x}`);
 }
 for(let e of [[[0,1,1],[0,2,1],[0,3,1]],[[0,1,1],[1,2,1],[0,2,1],[2,3,1]]]){
  let rejected=false;try{graph(4,e,15)}catch(_){rejected=true}if(!rejected)throw Error("guard failed");totals.guards++;
 }
 return {totals,examples};
}
console.log(JSON.stringify(reconstruction(), null, 2));
