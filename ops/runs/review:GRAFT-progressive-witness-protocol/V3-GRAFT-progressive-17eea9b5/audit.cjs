function audit(split,run){
 const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)
 const requireEqual=(a,b,ctx)=>{if(a!==b)throw Error(ctx+" expected "+a+" got "+b)}
 const span=gs=>gs.reduce((s,g)=>new Set([...s,...Array.from(s,v=>v^g)]),new Set([0]))
 const sizes=(xs)=>Math.log2(xs.length)
 let count=0,demand=0,credited=0,saved=0,tied=0,over=0
 const groups={}
 function checkGroup(row,f,idx,partial){
   const {d,h,gL,gM,name}=f, N=2**d
   const mode=["none","fourth","all"][Math.floor((idx%6)/2)], reps=idx%2===0?1:4
   requireEqual(name,row.fixture,"fixture order"); requireEqual(mode,row.mode,"demand");requireEqual(reps,row.reps,"repetitions")
   const spaces=[span(gL),span(gM)]
   const fibers=spaces.map(S=>Array.from({length:N},(_,x)=>Array.from({length:2**h},(_,y)=>y).filter(y=>S.has(x+(y<<d)))))
   const ranks=fibers.map(v=>sizes(v[0]))
   const rank=Math.log2(span([...fibers[0][0],...fibers[1][0]]).size),q=h-rank
   const bytes=[],g=groups[mode+"/"+reps]??={groups:0,isolated:[0,0,0],reported:[0,0,0],seedBits:0,seedBytes:0}
   let finalW=0
   for(const [i,a] of row.arms.entries()){
     requireEqual(["C","D","Dprime"][i],a.name,"arm")
     const led={}
     function frame(k,n,legacy){
       const z=led[k]??={frames:0,payloadBits:0,bytes:0,legacyBits:0}
       z.frames++;z.payloadBits+=n;z.bytes+=5+Math.ceil(n/8);z.legacyBits+=legacy
     }
     for(const r of ranks)frame("setupLocal",24+h*r,h*r)
     if(i)for(let j=0;j<2;j++)frame("setupCommon",24+h*rank,h*rank)
     let pos=0,w=0
     requireEqual(N*reps,a.records.length,"records")
     for(let j=0;j<N*reps;j++){
       const x=j%N, left=fibers[0][x],right=fibers[1][x],ys=left.filter(y=>right.includes(y))
       for(const v of [left,right]){
         frame("query",d,d)
         const n=1+(v.length?(i?q:h):0);frame("reply",n,n)
       }
       frame("decision",1,0)
       const ok=ys.length>0,need=ok&&(mode==="all"||(mode==="fourth"&&pos%4===0))
       if(ok)pos++
       const [decision,y]=a.records[j];requireEqual(ok,decision,"decision")
       if(need){
         w++;if(!ys.includes(y))throw Error("invalid witness")
         if(i)for(let j=0;j<2;j++){frame("request",0,0); const n=i===1?h:rank;frame("retransmit",n,n)}
         for(let j=0;j<2;j++)frame("witness",h,h)
       }else requireEqual(null,y,"unsolicited witness")
       requireEqual(row.arms[0].records[j][1],y,"cross-arm equality")
     }
     requireEqual(pos,a.positive,"positive");requireEqual(w,a.witnesses,"requested")
     requireEqual(Object.keys(led).length,Object.keys(a.ledger).length,"categories")
     for(const [k,v] of Object.entries(led))for(const field of Object.keys(v))requireEqual(v[field],a.ledger[k][field],k+" "+field)
     const included=N*reps+4*w
     requireEqual(sum(a.cost)+included,a.total,"interleaved audit")
     if(!partial){g.isolated[i]+=sum(a.cost);g.reported[i]+=a.total;credited+=included}
     bytes.push(Object.values(led).reduce((s,b)=>s+b.bytes,0));finalW=w
   }
   if(partial)return
   count+=N*reps;demand+=finalW;g.groups++
   if(bytes[2]>bytes[0])over++
   if(bytes[2]<bytes[1])saved++;else if(bytes[2]===bytes[1])tied++
   if(name.startsWith("seed")){g.seedBits+=2*q*finalW;g.seedBytes+=bytes[1]-bytes[2]}
 }
 run.rows.forEach((r,i)=>checkGroup(r,split.rows[Math.floor(i/6)],i,false))
 checkGroup(run.partial,split.rows[Math.floor(run.rows.length/6)],run.rows.length,true)
 const completeAndPartial=[...run.rows,run.partial].flatMap(r=>r.arms)
 const unitemized=run.total-run.prior-sum(run.meter)-completeAndPartial.reduce((n,a)=>n+sum(a.cost),0)
 return {groups,queries:count,demand,over,saved,tied,includedAudit:credited,unitemized,stop:run.stop}
}

if (require.main===module) {
  const fs=require("node:fs")
  const read=path=>JSON.parse(fs.readFileSync(path,"utf8"))
  console.log(JSON.stringify(audit(read(process.argv[2]),read(process.argv[3])),null,2))
}
