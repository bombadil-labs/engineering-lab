// Independent baseline-order sensitivity test; no target implementation used.
function reconstruct(){
  const counts={fixtures:0,branches:0,feasible:0,infeasible:0,oracleAssignments:0,scansForward:0,scansReverse:0,augmentForward:0,augmentReverse:0,branchScanDiff:0,fixtureScanDiff:0,reverseMore:0,reverseLess:0,certificates:0};let first=null, rows=[];
  function flow(n,edges,reverse){
    const src=n,sink=n+1,g=Array.from({length:n+2},()=>[]);let scans=0,aug=0,total=0;
    function add(u,v,c){let a={v,c,rev:g[v].length},b={v:u,c:0,rev:g[u].length};g[u].push(a);g[v].push(b)}
    for(const [u,v,c] of (reverse?[...edges].reverse():edges))if(c>0)add(u,v,c);
    let seen;
    while(true){let p=Array(n+2).fill(null),q=[src];p[src]=[-1,-1];for(let i=0;i<q.length&&p[sink]===null;i++){let u=q[i];for(let j=0;j<g[u].length;j++){scans++;let e=g[u][j];if(e.c>0&&p[e.v]===null){p[e.v]=[u,j];q.push(e.v);if(e.v===sink)break}}}
      if(p[sink]===null){seen=p.map(x=>x!==null);break}
      let d=Infinity;for(let v=sink;v!==src;){let [u,j]=p[v];d=Math.min(d,g[u][j].c);v=u}for(let v=sink;v!==src;){let [u,j]=p[v],e=g[u][j];e.c-=d;g[v][e.rev].c+=d;v=u}total+=d;aug++;
    }
    let cut=edges.reduce((s,[u,v,c])=>s+(seen[u]&&!seen[v]?c:0),0);if(cut!==total)throw Error("flow/cut mismatch");return{total,scans,aug,seen};
  }
  function energy(rows,x,M){return rows.reduce((s,r)=>s+(r.v.reduce((p,i)=>p^x[i],0)?(r.h?M:r.w):0),0)}
  for(const n of [4,6,8,10,12])for(const k of [0,1,2,4,8]){
    let base=[];for(let i=0;i<n-1;i++)base.push({v:[i,i+1],w:1+i%3,t:"pair",i});for(let i=0;i<n;i++)base.push({v:[i],w:1+(i+1)%3,t:"unary",i});
    let state=17+n*100+k;for(let j=0;j<k;j++){let v=[];while(v.length<3){state=(Math.imul(1664525,state)+1013904223)>>>0;let a=state%n;if(!v.includes(a))v.push(a)}base.push({v:v.sort((a,b)=>a-b),w:1+j%3,t:"triple",i:j})}
    for(let mode=0;mode<5;mode++){
      const rr=base.map(r=>({...r,h:mode===3||((mode===1||mode===4)&&r.t==="pair"&&r.i%2===0)||((mode===2||mode===4)&&r.t==="triple"&&r.i%2===0)}));
      const M=1+rr.reduce((s,r)=>s+(r.h?0:r.w),0), fixed=new Set([0]), triples=rr.filter(r=>r.t==="triple");
      while(triples.some(r=>r.v.filter(v=>fixed.has(v)).length<2)){let best=-1,score=-1;for(let i=0;i<n;i++)if(!fixed.has(i)){let a=triples.filter(r=>r.v.includes(i)&&r.v.filter(v=>fixed.has(v)).length<2).length;if(a>score){best=i;score=a}}if(score<=0)throw Error("boundary failure");fixed.add(best)}
      let S=[...fixed].filter(v=>v!==0).sort((a,b)=>a-b),best=Infinity, fs=0,rs=0,fa=0,ra=0;
      for(let a=0;a<(1<<S.length);a++){const x=Array(n).fill(-1);x[0]=1;S.forEach((v,i)=>x[v]=(a>>i)&1);let edges=[],constant=0;for(const r of rr){let p=0,v=[];for(const i of r.v){if(x[i]===-1)v.push(i);else p^=x[i]}let w=r.h?M:r.w;if(v.length===0)constant+=p*w;else if(v.length===1)edges.push(p?[n,v[0],w]:[v[0],n+1,w]);else if(v.length===2&&p===0){edges.push([v[0],v[1],w],[v[1],v[0],w])}else throw Error("unexpected factor");}
        const f=flow(n,edges,false),g=flow(n,edges,true);if(f.total!==g.total)throw Error("order changed optimum");
        for(const h of [f,g]){let y=x.map((b,i)=>b===-1?+h.seen[i]:b);if(energy(rr,y,M)!==h.total+constant)throw Error("replay mismatch");counts.certificates++}
        best=Math.min(best,f.total+constant);fs+=f.scans;rs+=g.scans;fa+=f.aug;ra+=g.aug;counts.branches++;
        if(f.scans!==g.scans){counts.branchScanDiff++;if(first===null)first={n,k,mode,a,f:{flow:f.total,scans:f.scans,aug:f.aug},g:{flow:g.total,scans:g.scans,aug:g.aug},constant,edges}}
      }
      let oracle=Infinity;for(let a=0;a<(1<<(n-1));a++){const x=Array.from({length:n},(_,i)=>i===0?1:(a>>(i-1))&1);oracle=Math.min(oracle,energy(rr,x,M));counts.oracleAssignments++}
      if(best!==oracle)throw Error("oracle mismatch");counts.fixtures++;counts[best<M?"feasible":"infeasible"]++;counts.scansForward+=fs;counts.scansReverse+=rs;counts.augmentForward+=fa;counts.augmentReverse+=ra;if(fs!==rs)counts.fixtureScanDiff++;if(rs>fs)counts.reverseMore++;if(rs<fs)counts.reverseLess++;rows.push({n,k,mode,branches:1<<S.length,oracle,feasible:best<M,fs,rs,fa,ra});
    }
  }
  if(counts.scansForward+counts.scansReverse+counts.oracleAssignments>20000000)throw Error("cap exceeded");
  return{counts,first,rows};
}
console.log(JSON.stringify(reconstruct(),null,2));
