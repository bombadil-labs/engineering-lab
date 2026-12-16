"use strict";
const portalControls = function portalControls() {
  const LIMIT=9679814, counts={construction:0,brute:0,contraction:0,branch:0,residual:0,gauge:0,cut:0,replay:0,aggregation:0,cycle:0,conditional:0};
  let total=0;
  function charge(k,n=1){if(total+n>LIMIT)throw Error("cap before "+k);total+=n;counts[k]+=n;}
  function row(v,w=1,p=false){charge("construction");return {v,w,p};}
  function evalRows(rows,x,k){let cost=0,ok=x[0]===1;charge(k);for(const r of rows){charge(k,1+r.v.length);let z=0;for(const i of r.v)z^=x[i];if(r.p&&z)ok=false;if(!r.p)cost+=r.w*z;}return {ok,cost};}
  function brute(n,rows){let best=null,witness=null;for(let m=0;m<2**(n-1);m++){charge("brute",n);let x=Array.from({length:n},(_,i)=>i===0?1:(m>>(i-1))&1);let e=evalRows(rows,x,"brute");if(e.ok&&(best===null||e.cost<best)){best=e.cost;witness=x;}}return {best,witness,assignments:2**(n-1)};}
  function solve(n,rows,arm){
    const orig=rows;rows=rows.map(r=>{let s=new Set();charge("contraction",1+r.v.length);for(let v of r.v){if(s.has(v))s.delete(v);else s.add(v);}return {...r,v:[...s].sort((a,b)=>a-b)};});
    let par=Array.from({length:n},(_,i)=>i);charge("contraction",n);
    function root(i){charge("contraction");while(par[i]!==i){charge("contraction");i=par[i];}return i;}
    for(const r of rows){charge("contraction");if(r.p&&r.v.length===2){let a=root(r.v[0]),b=root(r.v[1]);par[Math.max(a,b)]=Math.min(a,b);}}
    const roots=Array.from({length:n},(_,i)=>root(i)), vs=[...new Set(roots)].sort((a,b)=>a-b), anchor=roots[0], W=rows.reduce((s,r)=>{charge("contraction");return s+(r.p?0:r.w)},0), M=W+1;
    const rs=rows.map(r=>{let s=new Set();for(let i of r.v){charge("contraction");let a=roots[i];if(s.has(a))s.delete(a);else s.add(a);}return {v:[...s].sort((a,b)=>a-b),w:r.p?M:r.w};}).filter(r=>r.w>0);
    let chosen=new Set(), triples=rs.filter(r=>r.v.length===3&&!r.v.includes(anchor));charge("branch",rs.length);
    if(arm==="B"){for(let r of rs)if(r.v.length===3)for(let v of r.v){charge("branch");if(v!==anchor)chosen.add(v);}}
    else {while(triples.length){let best=-1,bn=0;for(let v of vs){if(v===anchor||chosen.has(v))continue;let c=0;for(let r of triples){charge("branch",4);if(r.v.includes(v))c++;}if(c>bn){best=v;bn=c;}}if(best<0)throw Error("hitting set failure");chosen.add(best);triples=triples.filter(r=>{charge("branch",3);return !r.v.includes(best)});}}
    let best=null,witness=null,stats={fixed:[...chosen],branchNodes:0,balancedLeaves:0,frustrated:0,maxFixed:0,augmentations:0,maxGraphNodes:0,maxGraphArcs:0,penaltyRejected:0,leafCuts:[],aggregatePasses:0,rawPairs:0,effectivePairs:0,cancelledPairs:0,plans:[],conditionalChecks:0};
    function leaf(f,plan=null){
      charge("branch");stats.branchNodes++;stats.maxFixed=Math.max(stats.maxFixed,f.size);
      let free=vs.filter(v=>!f.has(v)), residual=[], constant=0;charge("residual",vs.length);
      for(let r of rs){let v=[],s=0;charge("residual",1+r.v.length);for(let i of r.v){if(f.has(i))s^=f.get(i);else v.push(i);}if(v.length===0)constant+=r.w*s;else if(v.length<=2)residual.push({v,s,w:r.w});else throw Error("unconditioned ternary");}
      if(arm==="D"||arm==="E"){
        const pair=new Map(), unary=[];stats.aggregatePasses++;
        for(const r of residual){charge("aggregation",1+r.v.length);if(r.v.length===1){unary.push(r);continue;}stats.rawPairs++;let key=r.v.join(","),a=pair.get(key);if(!a){a={v:r.v,w:[0,0]};pair.set(key,a);}a.w[r.s]+=r.w;}
        residual=unary;const edges=[];
        for(const a of pair.values()){charge("aggregation",4);constant+=Math.min(...a.w);let w=Math.abs(a.w[0]-a.w[1]);if(w){let r={v:a.v,s:a.w[1]>a.w[0]?1:0,w};residual.push(r);edges.push(r);stats.effectivePairs++;}else stats.cancelledPairs++;}
        if(arm==="E"&&!plan){
          let H=[],cycles=[],deleted=new Set(),finalGauge;
          for(;;){
            const adj=new Map();charge("cycle",free.length);
            for(const v of free)if(!deleted.has(v))adj.set(v,[]);
            for(const e of edges){charge("cycle",3);const [a,b]=e.v;if(adj.has(a)&&adj.has(b)){adj.get(a).push([b,e.s]);adj.get(b).push([a,e.s]);}}
            for(const ns of adj.values()){charge("cycle",ns.length);ns.sort((a,b)=>{charge("cycle");return a[0]-b[0];});}
            const g=new Map(),parent=new Map(),sign=new Map();let conf=null;
            outer:for(const v of adj.keys()){charge("cycle");if(g.has(v))continue;g.set(v,0);parent.set(v,null);let q=[v];for(let k=0;k<q.length;k++){let a=q[k];for(const [b,s] of adj.get(a)){charge("cycle");if(!g.has(b)){g.set(b,g.get(a)^s);parent.set(b,a);sign.set(b,s);q.push(b);}else if((g.get(a)^g.get(b))!==s){conf=[a,b,s];break outer;}}}}
            if(!conf){finalGauge=[...g];break;}
            let [a,b,s]=conf,pa=[],pb=[],aa=a,bb=b;
            while(aa!==null){charge("cycle");pa.push(aa);aa=parent.get(aa);}
            while(bb!==null){charge("cycle",1+pa.length);pb.push(bb);if(pa.includes(bb))break;bb=parent.get(bb);}
            const lca=pb[pb.length-1],ia=pa.indexOf(lca);charge("cycle",pa.length);
            if(ia<0)throw Error("cycle LCA missing");const verts=pa.slice(0,ia+1).concat(pb.slice(0,-1).reverse());
            let parity=s;for(let i=0;i<ia;i++){charge("cycle");parity^=sign.get(pa[i]);}for(let i=0;i<pb.length-1;i++){charge("cycle");parity^=sign.get(pb[i]);}
            if(parity!==1)throw Error("nonnegative cycle certificate");
            charge("cycle",verts.length);const pick=Math.min(...verts);deleted.add(pick);H.push(pick);cycles.push({vertices:verts,conflict:conf,parity,deleted:pick});
          }
          const record={initial:[...f],H,cycles,finalGauge,edges:edges.map(e=>({v:e.v,s:e.s,w:e.w}))};stats.plans.push(record);
          const p={edges:new Map(edges.map(e=>[e.v.join(","),e.s])),deleted};
          charge("cycle",edges.length);
          if(H.length){function enumerate(i,h){charge("branch");if(i===H.length){leaf(h,p);return;}for(let b=0;b<2;b++){let j=new Map(h);j.set(H[i],b);enumerate(i+1,j);}}enumerate(0,f);return;}
          plan=p;
        }
        if(arm==="E"&&plan){let expected=0;for(const [key,s] of plan.edges){charge("cycle",3);const [a,b]=key.split(",").map(Number);if(!f.has(a)&&!f.has(b))expected++;}if(expected!==edges.length)throw Error("surviving edge count");for(const e of edges){charge("cycle",3);if(plan.edges.get(e.v.join(","))!==e.s)throw Error("residual sign changed");}}
      }
      let adj=new Map(free.map(v=>[v,[]]));charge("gauge",free.length);
      for(let r of residual)if(r.v.length===2){charge("gauge",2);let [a,b]=r.v;adj.get(a).push([b,r.s]);adj.get(b).push([a,r.s]);}
      let g=new Map(),conf=null;
      outer:for(let v of free){charge("gauge");if(g.has(v))continue;g.set(v,0);let q=[v];for(let k=0;k<q.length;k++){let a=q[k];for(let [b,s] of adj.get(a)){charge("gauge");let want=g.get(a)^s;if(!g.has(b)){g.set(b,want);q.push(b);}else if(g.get(b)!==want){conf=[a,b].sort((a,b)=>a-b);break outer;}}}}
      if(conf){if(arm==="B"||arm==="E")throw Error(arm+" frustrated");stats.frustrated++;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let h=new Map(f);h.set(conf[0],a);h.set(conf[1],b);leaf(h);}return;}
      stats.balancedLeaves++;
      let idx=new Map(free.map((v,i)=>[v,i])),S=free.length,T=S+1,N=T+1,A=Array.from({length:N},()=>[]);charge("cut",N);
      function edge(a,b,w){if(!w)return;charge("cut",2);let ai=A[a].length,bi=A[b].length;A[a].push({to:b,rev:bi,c:w});A[b].push({to:a,rev:ai,c:0});}
      for(let r of residual){charge("cut");let a=r.v[0],s=r.s^g.get(a);if(r.v.length===1){if(s===0)edge(S,idx.get(a),r.w);else edge(idx.get(a),T,r.w);}else{let b=r.v[1];if((s^g.get(b))!==0)throw Error("gauge violation");edge(idx.get(a),idx.get(b),r.w);edge(idx.get(b),idx.get(a),r.w);}}
      stats.maxGraphNodes=Math.max(stats.maxGraphNodes,N);stats.maxGraphArcs=Math.max(stats.maxGraphArcs,A.reduce((s,a)=>s+a.length,0));let flow=0,reachable;
      while(true){let prev=Array(N).fill(null),q=[S];prev[S]=[-1,-1];charge("cut",N);for(let k=0;k<q.length;k++){let a=q[k];for(let j=0;j<A[a].length;j++){charge("cut");let e=A[a][j];if(e.c>0&&prev[e.to]===null){prev[e.to]=[a,j];q.push(e.to);}}}
        if(prev[T]===null){reachable=prev;break;}let m=Infinity;for(let b=T;b!==S;){charge("cut");let [a,j]=prev[b];m=Math.min(m,A[a][j].c);b=a;}for(let b=T;b!==S;){charge("cut");let [a,j]=prev[b],e=A[a][j];e.c-=m;A[b][e.rev].c+=m;b=a;}flow+=m;stats.augmentations++;}
      let x=roots.map(v=>f.has(v)?f.get(v):((reachable[idx.get(v)]===null?1:0)^g.get(v)));charge("replay",n);
      let actual=evalRows(orig,x,"replay"),pen=0;for(let r of orig){charge("replay",1+r.v.length);let z=0;for(let v of r.v)z^=x[v];pen+=z*(r.p?M:r.w);}
      let exact=Infinity;for(let m=0;m<2**free.length;m++){charge("conditional",free.length+roots.length);const bits=new Map(f);free.forEach((v,i)=>bits.set(v,(m>>i)&1));const xx=roots.map(v=>bits.get(v));let score=0;for(const r of orig){charge("conditional",1+r.v.length);let z=0;for(const v of r.v)z^=xx[v];score+=z*(r.p?M:r.w);}exact=Math.min(exact,score);}stats.conditionalChecks++;if(exact!==constant+flow)throw Error("conditional oracle mismatch");if(pen!==constant+flow)throw Error("cut certificate mismatch "+JSON.stringify({arm,x,pen,constant,flow}));stats.leafCuts.push({fixed:[...f],cut:flow,constant,feasible:actual.ok});
      if(!actual.ok){stats.penaltyRejected++;return;}if(best===null||actual.cost<best){best=actual.cost;witness=x;}
    }
    let list=[...chosen];function initial(i,f){charge("branch");if(i===list.length){leaf(f);return;}for(let b=0;b<2;b++){let h=new Map(f);h.set(list[i],b);initial(i+1,h);}}initial(0,new Map([[anchor,1]]));
    return {best,witness,stats,roots,W,M};
  }
  const cases=[
   {id:"t0",n:5,rows:[row([0,1],3),row([1,2],2),row([2,3],4),row([3,4],1),row([4],5)]},
   {id:"concentrated",n:8,rows:[row([1,2,3],4),row([1,4,5],3),row([1,6,7],2),row([0,1],3),row([2,4],1),row([5,7],2)]},
   {id:"disjoint",n:8,rows:[row([1,2,3],4),row([4,5,6],3),row([0,1],3),row([2,4],1),row([5,7],2)]},
   {id:"anchor-inside",n:5,rows:[row([0,1,2],4),row([1,3],2),row([2,4],2),row([3],1),row([4],1)]},
   {id:"anchor-outside",n:5,rows:[row([1,2,3],4),row([0,1],2),row([2,4],2),row([3],1),row([4],1)]},
   {id:"protected-ternary",n:5,rows:[row([1,2,3],0,true),row([0,1],2),row([0,2],3),row([0,3],4),row([4],2)]},
   {id:"odd-frustration",n:4,rows:[row([0,1,2],2),row([0,2,3],2),row([0,1,3],2),row([1],1),row([2],1),row([3],1)]},
   {id:"xor-cancellation",n:5,rows:[row([0,1],0,true),row([1,2],0,true),row([0,1,3],4),row([1,2],7),row([3,4],3),row([4],2)]},
   {id:"infeasible",n:4,rows:[row([0],0,true),row([0,1,2],2)]},
   {id:"parallel-frustration",n:4,rows:[row([1,2],3),row([0,1,2],4),row([0,3],1)]}
  ];
  cases.push({id:"equal-parallel",n:4,rows:[row([1,2],3),row([0,1,2],3),row([0,3],1)]},{id:"protected-penalty-negative",n:4,rows:[row([0],0,true),row([1,1,2],2),row([0,3],4)]});
  let results=[];
  for(let c of cases){let before={...counts};let arms={},charges={};for(const arm of ["A","B","C","D","E"]){let prev={...counts};let v=arm==="A"?brute(c.n,c.rows):solve(c.n,c.rows,arm);if(arm!=="A"&&arms.A.best!==v.best)throw Error("oracle disagreement "+c.id+" "+arm);if(v.witness){let ev=evalRows(c.rows,v.witness,"replay");if(!ev.ok||ev.cost!==v.best)throw Error("invalid witness");}arms[arm]=v;charges[arm]=Object.fromEntries(Object.keys(counts).map(k=>[k,counts[k]-prev[k]]));}results.push({...c,arms,charges});}
  // Frozen generation feasibility: no RNG draw is made for an impossible support target.
  const generatorAudit=[4,6,8,10,12].map(n=>({n,required:2*n,available:n*(n-1)/2,possible:2*n<=n*(n-1)/2,prefixes:[0,1,2,4,Math.min(8,n)]}));
  return {results,generatorAudit,total,counts,limit:LIMIT,accounting:"one row/variable/arc visit or explicit aggregate count; not machine instructions; excludes JSON serialization, register operations and small fixture metadata"};
};
console.log(JSON.stringify(portalControls(),null,2));
