function run(){
 const states=[-1,0,1,2],groups=[new Map(),new Map(),new Map(),new Map()], oracle=[new Map(),new Map(),new Map(),new Map()];let mismatch=0;
 const insert=(map,key,val)=>{if(!map.has(key))map.set(key,new Set());map.get(key).add(val)};
 const key=(i,e,f,d)=>[`${i},${e}`,`${i},${e},${f}`,`${i},${e},${f},${d}`];
 const answer=(f,d)=>`${f},${d}`;
 for(let n=0;n<1024;n++){
  const t=Array.from({length:5},(_,j)=>states[(n>>(2*(4-j)))&3]);
  const f=Number(t.includes(2));let d=0;for(let j=1;j<5;j++)if(t[j-1]!==-1&&t[j]===-1)d++;
  const a=answer(f,d),ks=key(t[0],t[4],f,d);ks.forEach((k,j)=>insert(groups[j],k,a));insert(groups[3],t.join(","),a);
  // constrained DP for exact observation; no use of enumeration query function
  let v=[t[0],t[0]===2?1:0,0];for(const b of t.slice(1)){v=[b,Math.max(v[1],Number(b===2)),v[2]+Number(v[0]>=0&&b<0)]}
  insert(oracle[3],t.join(","),answer(v[1],v[2]));
 }
 // Unconstrained transition DP: merge reachable states at each depth.
 for(const initial of states){
  let layer=new Set([`${initial},${Number(initial===2)},0`]);
  for(let step=0;step<4;step++){
   const next=new Set();for(const k of layer){const [s,f,d]=k.split(",").map(Number);for(const b of states)next.add(`${b},${Math.max(f,Number(b===2))},${d+Number(s>=0&&b<0)}`)}layer=next;
  }
  for(const k of layer){const [e,f,d]=k.split(",").map(Number);key(initial,e,f,d).forEach((x,j)=>insert(oracle[j],x,answer(f,d)))}
 }
 const summary=groups.map((m,j)=>{let flagAmbiguous=0,countAmbiguous=0,jointAmbiguous=0;for(const [k,v] of m){const b=oracle[j].get(k);if(!b||b.size!==v.size||[...v].some(a=>!b.has(a)))mismatch++;if(new Set([...v].map(a=>a.split(",")[0])).size>1)flagAmbiguous++;if(new Set([...v].map(a=>a.split(",")[1])).size>1)countAmbiguous++;if(v.size>1)jointAmbiguous++}for(const k of oracle[j].keys())if(!m.has(k))mismatch++;return {representation:["endpoint","endpoint+flag","endpoint+flag+count","raw (also genuine archived raw)"][j],groups:m.size,flagAmbiguous,countAmbiguous,jointAmbiguous}});
 return {traces:1024,mismatch,summary,endpoint00:[...groups[0].get("0,0")].sort(),endpoint00Flag0:[...groups[1].get("0,0,0")].sort(),endpoint00Flag1:[...groups[1].get("0,0,1")].sort(),projectedGroups:summary.slice(0,3).reduce((s,x)=>s+x.groups,0)};
}
console.log(JSON.stringify(run(),null,2));
