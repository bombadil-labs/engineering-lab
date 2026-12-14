function run(){
 const pop=x=>{let k=0;for(;x;x&=x-1)k++;return k};
 const ceil=x=>Math.ceil(Math.log2(x));
 const out=[];
 for(const n of [3,4,5]){
  const E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);
  const m=E.length,N=1<<m,full=N-1;let checks=0,refinements=0;
  const conn=[],part=[];
  for(let g=0;g<N;g++){
   const adj=Array.from({length:n},()=>[]);
   E.forEach(([u,v],i)=>{if(g&(1<<i)){adj[u].push(v);adj[v].push(u)}});
   const labels=Array(n).fill(-1);
   for(let i=0;i<n;i++)if(labels[i]<0){labels[i]=i;const q=[i];for(let h=0;h<q.length;h++)for(const v of adj[q[h]])if(labels[v]<0){labels[v]=i;q.push(v)}}
   conn[g]=+(labels[0]===labels[n-1]);part[g]=conn[g]?"T":labels.join(",");checks++;
  }
  const ids=arr=>{const map=new Map();const cls=arr.map(x=>{if(!map.has(x))map.set(x,map.size);return map.get(x)});return {cls,count:map.size}};
  const same=(a,b)=>{const x=new Map(),y=new Map();for(let i=0;i<N;i++){if(x.has(a[i])&&x.get(a[i])!==b[i]||y.has(b[i])&&y.get(b[i])!==a[i])throw Error("fiber mismatch n="+n+" g="+i);x.set(a[i],b[i]);y.set(b[i],a[i])}};
  const sig=Array.from({length:N},(_,g)=>{let s="";for(let h=0;h<N;h++){s+=conn[g|h];checks++}return s});
  const q0=ids(sig);same(q0.cls,ids(part).cls);
  const sels=Array.from({length:N},(_,i)=>i).sort((a,b)=>pop(a)-pop(b)||a-b);
  let curr=Array(N).fill(0),count=1;const byK=[],rows=[];
  for(let k=0;k<=m;k++){
   for(const d of sels.filter(x=>pop(x)===k)){
    const z=ids(curr.map((c,g)=>{refinements++;return c+","+q0.cls[g&~d]}));curr=z.cls;count=z.count;
   }
   byK.push(curr.slice());const selectors=sels.filter(x=>pop(x)<=k).length;
   rows.push({k,classes:count,bits:ceil(count),selectors,selectorBits:ceil(selectors),packedGraphToClassBits:N*ceil(count),packedClassToRepresentativeBits:count*m,packedMergeTableBits:count*count*ceil(count)});
  }
  same(byK[0],q0.cls);
  const direct=Array.from({length:N},(_,g)=>{let s="";for(const d of sels.filter(x=>pop(x)<=1))for(let h=0;h<N;h++){s+=conn[(g|h)&~d];checks++}return s});
  same(byK[1],ids(direct).cls);
  const firstRaw=rows.find(r=>r.classes===N).k;
  if(n>=4&&firstRaw!==2*(n-2)-1)throw Error("threshold mismatch");
  const witness=(g,gp,d)=>{for(let h=0;h<N;h++){checks+=2;const a=conn[(g|h)&~d],b=conn[(gp|h)&~d];if(a!==b)return {g,gp,h,d,a,b}}return null};
  const internal=E.findIndex(([u,v])=>u!==0&&v!==n-1);
  let g=full,gp=internal>=0?full^(1<<internal):full^1;
  if(byK[firstRaw-1][g]!==byK[firstRaw-1][gp]){let seen=new Map();for(let i=0;i<N;i++){const c=byK[firstRaw-1][i];if(seen.has(c)){g=seen.get(c);gp=i;break}seen.set(c,i)}}
  let separation=null;for(const d of sels.filter(x=>pop(x)===firstRaw)){if(q0.cls[g&~d]!==q0.cls[gp&~d]){separation=witness(g,gp,d);break}}
  if(!separation||byK[firstRaw-1][g]!==byK[firstRaw-1][gp])throw Error("boundary witness missing");
  let reusable=null;
  outer:for(let d=1;d<N;d*=2){
   const seen=new Map();for(let i=0;i<N;i++){const c=byK[1][i],next=byK[1][i&~d];if(seen.has(c)&&seen.get(c).next!==next){const j=seen.get(c).g;for(const s of sels.filter(x=>pop(x)<=1)){if(q0.cls[(i&~d)&~s]!==q0.cls[(j&~d)&~s]){const w=witness(i&~d,j&~d,s);reusable={g:i,gp:j,sharedClass:c,firstDelete:d,successorClasses:[next,seen.get(c).next],subsequent:w};break outer}}}if(!seen.has(c))seen.set(c,{g:i,next})}
  }
  out.push({n,m,N,edgeOrder:E,rows,firstRaw,boundary:separation,reusable,checks,refinements,controls:"Q0 exact direct signature vs terminal-saturated component partition; Q1 direct all H,D vs refined coordinate fibers; Q0 also identical to refinement"});
 }
 const total=out.reduce((a,x)=>({checks:a.checks+x.checks,refinements:a.refinements+x.refinements}),{checks:0,refinements:0});if(total.checks>15000000||total.refinements>2000000)throw Error("budget exceeded");
 return {out,total};
}
console.log(JSON.stringify(run(),null,2));
