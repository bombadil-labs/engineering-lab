function census(){
 const T=8, out=[];
 for(const L of [1,2,3]) for(const [policy,crash] of [["ack",null],["strict",null],["early",null],...Array.from({length:10},(_,i)=>["volatile",i===9?null:i]),["unbounded",null],["stop",null]]){
  const reuse=policy==="ack"?0:policy==="early"?L:policy==="stop"?99:L+1;
  const latest=m=>m===0?-1:31-Math.clz32(m);
  function run(explicit){
   let states=new Map([["-1,0",{old:explicit?0:-1,new:false,trace:[]}]]), n=0, errors=0, first=null, late=null, edges=new Set(), totals=[];
   const proj=s=>`${explicit?latest(s.old):s.old},${+s.new}`;
   for(let t=0;t<=T;t++){
    let next=new Map(), at=0;
    for(const s of states.values()) for(const inject of [false,true]){
     if(inject && !(t===0 || (policy==="volatile" && crash!==null && t>=crash)))continue;
     const old=inject?(explicit?s.old|(1<<t):t):s.old, last=explicit?latest(old):old;
     const avail=last>=0&&(policy==="unbounded"||t<=last+L);
     if(explicit && avail!==Array.from({length:T+1},(_,i)=>i).some(i=>(old&(1<<i))&&(policy==="unbounded"||t<=i+L)))throw Error("availability mismatch");
     const fresh=t>=reuse;
     for(const bundle of ["","O","N","ON","NO"]){
      if((bundle.includes("O")&&!avail)||(bundle.includes("N")&&!fresh))continue;
      n++;at++;
      let accepted=s.new,bad=false;
      for(const m of bundle){
       if(m==="O"&&fresh&&!accepted){bad=true;break;}
       if(m==="N")accepted=true;
      }
      const target={old,new:accepted,trace:[...s.trace,{t,inject,bundle}]};
      edges.add(`${t}|${proj(s)}|${+inject}|${bundle}|${bad?"ERROR":`${last},${+accepted}`}`);
      if(bad){errors++;if(!first)first=target.trace;if(last>L&&last>0&&!late)late=target.trace;continue;}
      const k=`${old},${+accepted}`;
      if(!next.has(k))next.set(k,target);
     }
    }
    totals.push(at);states=next;
   }
   return {n,errors,first,late,edges,totals};
  }
  const e=run(true),a=run(false);
  if(e.edges.size!==a.edges.size||[...e.edges].some(x=>!a.edges.has(x)))throw Error("projection edge mismatch "+[L,policy,crash]);
  const criterion=policy==="ack"||policy==="early"||policy==="unbounded"||(policy==="volatile"&&crash!==null);
  if((e.errors>0)!==criterion)throw Error("criterion mismatch "+[L,policy,crash]);
  out.push({L,policy,crash,reuse:reuse===99?null:reuse,explicit:e.n,latest:a.n,explicit_errors:e.errors,latest_errors:a.errors,projected_edges:e.edges.size,first:e.first,late:e.late});
 }
 return out;
}
const rows=census(); console.log(JSON.stringify(rows,null,2));
