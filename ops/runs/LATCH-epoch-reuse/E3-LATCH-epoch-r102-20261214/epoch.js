"use strict";
function experiment(){
 const rows=[];
 for(const N of [2,3])for(const W of [1,N])for(const M of [2,3])for(const policy of ["monotone","wrap","retire","stop"]){
  const full=(1<<N)-1, q=[[0,0,[]]], seen=new Set(["0,0"]), collisions=[];let transitions=0, stale=0,current=0,defers=0,rolls=0,blocked=0, reached=0;
  const tag=e=>policy==="monotone"?e:e%M;
  const add=(e,m,trace)=>{const key=e+","+m;if(!seen.has(key)){seen.add(key);q.push([e,m,trace]);}};
  for(let ix=0;ix<q.length;ix++){
   const [e,m,trace]=q[ix]; reached=Math.max(reached,e);let h=0;while(h<N&&(m&(1<<h)))h++;
   if(m===full&&e<M){transitions++;if(policy==="stop"&&e+1===M){blocked++;}else{rolls++;add(e+1,0,[...trace,["roll",e+1]]);}}
   // All past IDs were delivered (rollover requires full epoch); each may have delayed copies.
   // Current inputs are offered on demand; no send order restriction beyond receiver admission.
   for(let a=0;a<=e;a++)for(let s=0;s<N;s++){
    if(policy==="retire"&&a<e&&a+M<=e)continue; // all copies of old generation retired before tag reuse
    transitions++; const present=!!(m&(1<<s)), admissible=s<h+W;
    const oracle=a===e&&!present&&admissible;
    const accept=tag(a)===tag(e)&&!present&&admissible;
    if(a<e)stale++;else{current++;if(!present&&!admissible)defers++;}
    if(accept!==oracle){collisions.push({e,m,old:[a,s],current:[e,s],wire:[tag(a),s,"same payload"],trace:[...trace,["deliver",a,s]],oracle,accept});continue;}
    // Correct prefixes only; a first incorrect effect is an immediate safety failure.
    if(accept)add(e,m|(1<<s),[...trace,["deliver",a,s]]);
   }
  }
  const first=collisions[0]??null;
  rows.push({N,W,M,policy,states:seen.size,transitions,stale,current,defers,rolls,blocked,reached,first,collisionEdges:collisions.length,wireBits:Math.ceil(Math.log2(policy==="monotone"?M+1:M)),membershipBits:N,receiverTagBits:Math.ceil(Math.log2(policy==="monotone"?M+1:M)),stopFlagBits:policy==="stop"?1:0,retirementContract:policy==="retire"});
 }
 return {rows,totalTransitions:rows.reduce((s,r)=>s+r.transitions,0),totalStates:rows.reduce((s,r)=>s+r.states,0)};
}
console.log(JSON.stringify(experiment(),null,2));
