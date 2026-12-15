function census(){
  const policies=["ack-only","durable-strict","durable-early","volatile-strict","unbounded-strict","stop"];
  const rows=[];let counted=0,peak=0;
  const bit=(t,L)=>1<<(t+L);
  const latest=(mask,L)=>mask?31-Math.clz32(mask)-L:-99;
  const fail=(m)=>{throw Error(m)};
  function run(L,policy,c,abstract){
    const unbounded=policy==="unbounded-strict";
    const reuse=policy==="ack-only"?0:policy==="durable-early"?L:policy==="stop"?99:L+1;
    let states=new Map(), edges=new Set(), errors=0,collision=0,first=null,good=null,silent=null,trans=0,late=null;
    const add=(m,a,w)=>states.set(`${m}/${+a}`,{m,a,w});
    for(let mask=0;mask<1<<(L+1);mask++)add(abstract?latest(mask,L):mask,false,[`initial old injection ticks ${Array.from({length:L+1},(_,i)=>i-L).filter(t=>mask&bit(t,L)).join(",")||"none"}`]);
    for(let t=0;t<=8;t++){
      const next=new Map();
      for(const {m,a,w} of states.values()){
        const canInject=t>0&&(policy==="ack-only"||(policy==="volatile-strict"&&c!==null&&t>=c));
        for(const inject of canInject?[false,true]:[false]){
          let v=m;
          if(abstract){if(inject)v=t;if(!unbounded&&v<t-L)v=-99;}
          else {if(inject)v|=bit(t,L);if(!unbounded){for(let j=-L;j<t-L;j++)v&=~bit(j,L);}}
          const z=abstract?v:latest(v,L);
          const old=abstract?v!==-99:v!==0, fresh=t>=reuse;
          const collide=old&&fresh&&!a;
          if(collide)collision++;
          const sequences=["",...(old?["O"]:[]),...(fresh?["N"]:[]),...(old&&fresh?["ON","NO"]:[])];
          for(const seq of sequences){
            if(++counted>1000000)fail("transition cap");
            trans++;
            let b=a,bad=false,processed="";
            for(const event of seq){
              processed+=event;
              if(event==="O"&&fresh&&!b){bad=true;break;}
              if(event==="N")b=true;
            }
            const pre=abstract?m:latest(m,L);
            // Project each explicit transition into the abstract state coordinates.
            const signature=[t,pre,+a,+inject,z,seq,bad?"error":+b].join("/");
            edges.add(signature);
            const trace=[...w,`t=${t} ${inject?"inject old; ":""}${seq||"no delivery"}${bad?"; FIRST ERROR on "+processed:""}`];
            if(bad){
              errors++; if(!first)first=trace;
              if(inject&&t>L&&!late)late=trace;
            }else{
              const key=`${v}/${+b}`;
              if(!next.has(key))next.set(key,{m:v,a:b,w:trace});
              if(t===8&&b&&!good)good=trace;
              if(t===8&&!b&&!silent)silent=trace;
            }
          }
        }
      }
      states=next;peak=Math.max(peak,states.size,edges.size);
    }
    return {edges,errors,collision,first,good,silent,late,trans};
  }
  for(const L of [1,2,3])for(const policy of policies){
    // Crash enumeration matters only for volatile fence; other policies are invariant.
    const crashes=policy==="volatile-strict"?[null,...Array.from({length:9},(_,i)=>i)]:[null];
    for(const c of crashes){
      const a=run(L,policy,c,true), e=run(L,policy,c,false);
      if(a.edges.size!==e.edges.size||[...a.edges].some(x=>!e.edges.has(x)))fail(`projection mismatch ${L} ${policy} ${c}`);
      if(Boolean(a.errors)!==Boolean(a.collision)||Boolean(e.errors)!==Boolean(e.collision))fail("collision mismatch");
      const expected=policy==="ack-only"||policy==="durable-early"||policy==="unbounded-strict"||(policy==="volatile-strict"&&c!==null);
      if(Boolean(a.errors)!==expected)fail(`unexpected error status ${L} ${policy} ${c}`);
      rows.push({L,policy,crash:c,reuse:policy==="ack-only"?0:policy==="durable-early"?L:policy==="stop"?null:L+1,abstractTransitions:a.trans,explicitTransitions:e.trans,projectedEdges:a.edges.size,abstractFirstErrorEdges:a.errors,explicitFirstErrorEdges:e.errors,collisionContexts:a.collision,firstError:e.first,lateInjectionError:e.late,newEffectTrace:e.good,noCurrentEffectTrace:e.silent});
    }
  }
  return {rows,counted,peak,projectionMismatch:0,collisionMismatch:0,unsafe:rows.filter(r=>r.abstractFirstErrorEdges>0).length,safe:rows.filter(r=>r.abstractFirstErrorEdges===0).length};
}
console.log(JSON.stringify(census(),null,2));
