const fs=require('fs');
const pins=[
  [
    "b5627fd88a04ce12c9eeef1b0d1b74af27797584",
    "unit-n6.json",
    6,
    "path"
  ],
  [
    "ec563e98aca0f0afbb7b959e0859a2b912c89980",
    "weighted-n6.json",
    6,
    "path"
  ],
  [
    "2e8ca0e97c2b81d281538cf42769673e4a5e4f92",
    "cycle-n6.json",
    6,
    "cycle"
  ],
  [
    "e27bd7e0f5e038fd64c63dafc7a1b430c8fc0356",
    "path-n8.json",
    8,
    "path"
  ],
  [
    "2248d3f6ff54abe79d5a45af6807daa4946efe5f",
    "cycle-n8.json",
    8,
    "cycle"
  ],
  [
    "84a94113020d94054f16e39ba66cd0506546dd65",
    "path-n12.json",
    12,
    "path"
  ],
  [
    "706d42281e15c46456e75937f59a4ae8bbcd2884",
    "path-n12-mixed-sampled.json",
    12,
    "path"
  ],
  [
    "1c7d50ed49745b9ee4c5eb4cf47fd26537e8c463",
    "path-n12-sparse-powers.json",
    12,
    "path"
  ],
  [
    "ad0782bfe25a7928fc40b5f63764c0794872bd68",
    "path-n12-powers-merge.json",
    12,
    "path"
  ],
  [
    "949c61a877a9fa88a0b3f0700d6b6a0d975ab989",
    "path-n12-powers-second.json",
    12,
    "path"
  ]
];
function audit(pins, ledgers){
 const issues=[], groups={}, seen=new Set(), samples=[], phaseChecks=[], examples=[];
 let rows=0,candidates=0,tariffs=0,sampleCount=0,guardChecks=0,duplicate=0,controls=0;
 const chk=(b,ctx)=>{if(!b)issues.push(ctx)};
 const near=(a,b)=>Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b));
 for(let i=0;i<pins.length;i++){
  const [sha,name,n,top]=pins[i],j=ledgers[i];const group=groups[n+":"+top]??={rows:0,population:0,gains:0,winners64:{}};
  for(const r of j.rows){
   rows++;group.rows++; const {x,y,D,E,Z,K}=r;const regime=r.regime??"unit";const key=[n,top,regime,D,x].join(":");
   const isControl=!!r.label&&!["population","grid","frozen"].includes(r.label);
   if(seen.has(key))duplicate++;seen.add(key);
   if(isControl)controls++; else group.population++;
   const label=name+":"+key+":"+(r.label??"");chk((x^y)===D,label+" D");
   const energy=a=>E.reduce((s,[u,v,w])=>s+w*(1-2*(((a>>u)^(a>>v))&1)),0);
   const active=E.filter(([u,v])=>(D>>u&1)&&(D>>v&1));
   const k=active.reduce((s,[u,v,w])=>s+w*(1-2*(((x>>u)^(x>>v))&1)),0);
   const e0=energy(x)+energy(y);const shell=new Set();let N=0;
   for(let m=D;;m=(m-1)&D){N++;const a=x^m,b=y^m;if(energy(a)+energy(b)===e0)shell.add(a);if(m===0)break}
   candidates+=N;chk(N===r.N&&shell.size===Z&&k===K,label+" count/energy");
   let remaining=new Set(Array.from({length:n},(_,u)=>u).filter(u=>D>>u&1)),c=0;
   while(remaining.size){c++;const root=remaining.values().next().value;remaining.delete(root);let queue=[root];while(queue.length){const u=queue.pop();for(const [a,b] of active){const v=a===u?b:b===u?a:-1;if(remaining.has(v)){remaining.delete(v);queue.push(v)}}}}
   const geo=2**c;chk(geo===r.metrics.geo,label+" geometry");
   chk(r.metrics.proper===Z-(D?2:1)&&r.metrics.unordered===Z/(D?2:1),label+" proper/unordered");
   if(Z>geo)group.gains++;
   const rej=r.reject??r.rejection;chk(rej.hits===Z&&rej.self===N-Z+1,label+" rejection");
   const rng=(r.rng.sum??r.rng.expectedAttemptCostNumerator)/Z;
   const arms=r.arms??r;
   for(const [h0,actual] of Object.entries(r.horizon)){const h=+h0;const exp={D_resample:r.shared+h*rej.sum/Z,D_fixed:r.shared+h*rej.sum/N};
    for(const id of ["A","B","C"]){const a=arms[id];if(a&&typeof a==="object"){const draw=a.drawPer??(a.drawSum??a.draw)/Z;exp[id]=r.shared+a.build+h*(draw+rng)}}
    for(const [id,v] of Object.entries(exp)){tariffs++;chk(near(actual[id],v),label+" tariff "+h+" "+id+" actual="+actual[id]+" expected="+v)}
   }
   const win=Object.entries(r.horizon["64"]).filter(([id])=>id!=="D_fixed").sort((a,b)=>a[1]-b[1])[0]?.[0];group.winners64[win]=(group.winners64[win]??0)+1;
   for(const s of r.B?.samples??[]){sampleCount++;chk(shell.has(s.a)&&(s.a^s.b)===D&&s.reverseCount===Z&&energy(s.a)+energy(s.b)===s.fullEnergy,label+" sample rank "+s.r)}
   if(D===(1<<n)-1&&((n===12&&regime==="powers")||(regime==="unit"&&x===0)))examples.push({n,top,regime,x,K,Z,geo,h64:r.horizon["64"],entries:r.B?.entries,payloadA:r.A?.payload,payloadB:r.B?.payload});
  }
  if(j.phases){const sum=j.phases.reduce((a,p)=>a+p.cost,0);const over=j.phases.filter(p=>p.cost>p.bound).length;phaseChecks.push({name,phaseCount:j.phases.length,sum,used:j.used,over});chk(sum===j.used,name+" phase sum");chk(over===0,name+" phase bound");guardChecks+=j.phases.length}
 }
 return {rows,candidates,tariffs,sampleCount,guardChecks,controls,duplicate,groups,examples,phaseChecks,issues,ledgerFinal:ledgers.at(-1).cumulative};
}
const ledgers=pins.map(([,name])=>JSON.parse(fs.readFileSync(require('path').join(process.argv[2]||'.',name),'utf8')));
console.log(JSON.stringify(audit(pins,ledgers),null,2));
