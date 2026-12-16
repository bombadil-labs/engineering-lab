// Node: node comparative-audit.cjs <directory containing six frozen author JSON files>
const fs=require('fs'),path=require('path');
function audit(man,controls,geo,...ledgers){
 let visits=0,checks=0,fail=[],feasible=0,witnesses=0,cycles=0,gauges=0,conditional=0,rootChecks=0;
 const charge=(n=1)=>{visits+=n;if(visits>10000000)throw Error("audit cap")};
 const ck=(v,msg)=>{checks++;if(!v)fail.push(msg)};
 const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
 function score(rows,x,a=0){let cost=0,ok=x[a]===1;for(const r of rows){charge(1+r.v.length);let z=0;for(const i of r.v)z^=x[i];if(r.p&&z)ok=false;if(!r.p)cost+=r.w*z}return ok?cost:null}
 function brute(n,rows){let best=null;for(let i=0;i<2**(n-1);i++){charge(n);const x=Array.from({length:n},(_,k)=>k===0?1:(i>>(k-1))&1);const s=score(rows,x);if(s!==null&&(best===null||s<best))best=s}return best}
 function cert(a,id){if(!a.stats)return;for(const p of a.stats.plans??[]){let deleted=new Set(),edges=new Map(p.edges.map(e=>[e.v.slice().sort((a,b)=>a-b).join(","),e.s]));for(const c of p.cycles){let s=0,valid=true;for(let i=0;i<c.vertices.length;i++){charge();let u=c.vertices[i],v=c.vertices[(i+1)%c.vertices.length],key=[u,v].sort((a,b)=>a-b).join(",");if(!edges.has(key)||deleted.has(u)||deleted.has(v))valid=false;s^=edges.get(key)??0}ck(valid&&s===1&&c.deleted===Math.min(...c.vertices),id+" cycle");deleted.add(c.deleted);cycles++}ck(p.H.length===deleted.size&&p.H.every(v=>deleted.has(v)),id+" H");let g=new Map(p.finalGauge);for(const e of p.edges){charge();if(e.v.some(v=>deleted.has(v)))continue;ck(g.has(e.v[0])&&g.has(e.v[1])&&(g.get(e.v[0])^g.get(e.v[1]))===e.s,id+" gauge");gauges++}}}
 function inspect(r,rows,n,a=0,expected=undefined){const b=expected===undefined?brute(n,rows):expected;for(const [k,arm] of Object.entries(r.arms)){ck(arm.best===b,r.id+" "+k+" optimum");if(b!==null){ck(arm.witness?.length===n&&score(rows,arm.witness,a)===b,r.id+" "+k+" witness");witnesses++}else ck(arm.witness===null,r.id+" "+k+" infeasible witness");cert(arm,r.id+" "+k)}return b}
 for(const r of controls.results)inspect(r,r.rows,r.n);
 const totals=Object.fromEntries("ABCDE".split("").map(k=>[k,{full:0,conditional:0,leaves:0}]));let wins=0,random=0;
 const bs=new Map(man.bases.map(b=>[b.id,b]));
 for(const l of ledgers){ck(sum(l.counts)===l.total,"ledger vector");for(const r of l.results){const label=man.labels[random++];ck(r.id===label.id,"label order");const b=bs.get(label.base),rows=[...b.unary,...b.binary,...b.ternary.slice(0,label.t),...b.protected];const optimum=inspect(r,rows,b.n);if(optimum!==null)feasible++;for(const k of "ABCDE"){const a=r.arms[k],c=r.charges[k];totals[k].full+=sum(c);totals[k].conditional+=c.conditional;totals[k].leaves+=a.stats?.balancedLeaves??0;conditional+=a.stats?.conditionalChecks??0}if(sum(r.charges.E)-r.charges.E.conditional<sum(r.charges.D)-r.charges.D.conditional)wins++}}
 // Independent grid-cell incidence construction, then connected components of private two-triangle edges.
 const geometry=[];
 for(const r of geo.results){const n=r.n,es=r.es,tri=[],edgeMap=new Map();let anchor=-1;
 for(let p=0;p<=n;p++){const ps=es.map((e,i)=>[e,i]).filter(([e])=>p===n||e[0]===p||e[1]===p).map(([,i])=>i);const d=ps.length,ports=new Map();ps.forEach((e,i)=>[[0,0],[1,0],[1,1],[0,1]].forEach(([dx,dy],j)=>ports.set(`${3*i+1+dx},${1+dy}`,`p${e}:${j}`)));const v=(x,y)=>ports.get(`${x},${y}`)??`v${p}:${x},${y}`;
 for(let y=0;y<3;y++)for(let x=0;x<3*d+3;x++){if(y===1&&x%3===1&&x<3*d)continue;const a=v(x,y),b=v(x+1,y),c=v(x+1,y+1),z=v(x,y+1);for(const [j,vs] of [[0,[a,b,c]],[1,[a,c,z]]]){const idx=tri.length;tri.push(p);if(p===n&&x===3*d+1&&y===1&&j===0)anchor=idx;for(let k=0;k<3;k++){charge();const key=[vs[k],vs[(k+1)%3]].sort().join("|");if(!edgeMap.has(key))edgeMap.set(key,[]);edgeMap.get(key).push(idx)}}}}
 const rows=[],adj=tri.map(()=>[]),hist={1:0,2:0,3:0};for(const [key,v] of edgeMap){charge();hist[v.length]++;const port=key.startsWith("p")&&key.split("|")[1].startsWith("p");let w=0;if(port&&/:0\|p\d+:1$/.test(key))w=es[Number(key.split(":")[0].slice(1))][2];const p=!port&&v.length===2;rows.push({v,w,p});if(p){adj[v[0]].push(v[1]);adj[v[1]].push(v[0])}}
 const seen=new Set(),comps=[];for(let i=0;i<tri.length;i++){if(seen.has(i))continue;let q=[i];seen.add(i);for(let j=0;j<q.length;j++)for(const z of adj[q[j]]){charge();if(!seen.has(z)){seen.add(z);q.push(z)}}comps.push(q)}
 ck(comps.length===n+1&&comps.every(c=>new Set(c.map(i=>tri[i])).size===1),r.id+" components");rootChecks+=comps.length;
 ck(tri.length===r.triangles&&edgeMap.size===r.edges&&anchor===r.anchor&&JSON.stringify(hist)===JSON.stringify(r.hist),r.id+" geometry");
 let best=null;for(let m=0;m<2**n;m++){let x=tri.map(p=>p===n?1:(m>>p)&1),s=score(rows,x,anchor);ck(s!==null,r.id+" uniform feasibility");if(best===null||s<best)best=s}
 for(const [k,v] of Object.entries(r.variants))inspect({id:r.id+" "+k,arms:v.arms},rows,tri.length,anchor,best);
 geometry.push({id:r.id,best,components:comps.length,triangles:tri.length,edges:edgeMap.size});
 }
 const complete=Object.values(totals).reduce((s,x)=>s+x.full,0),randomCost=ledgers.reduce((s,l)=>s+l.total,0),construction=ledgers.reduce((s,l)=>s+l.counts.construction,0);
 return {visits,checks,fail,random,feasible,witnesses,cycles,gauges,conditional,rootChecks,geometry,totals,wins,randomCost,construction,partial:randomCost-complete-construction,grand:man.cumulative_logical_charges+controls.total+geo.total+randomCost,cursor:ledgers.at(-1).next};
}
const names=["manifest.json","controls-ae.json","geometry-ae.json","random-prefix80.json","random-n8.json","random-n10.json"];
console.log(JSON.stringify(audit(...names.map(n=>JSON.parse(fs.readFileSync(path.join(process.argv[2],n),'utf8')))),null,2));
