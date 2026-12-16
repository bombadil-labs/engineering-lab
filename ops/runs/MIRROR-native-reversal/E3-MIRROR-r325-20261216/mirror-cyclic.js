"use strict";
function mirrorCyclic(a,b){
 const cap=10000000, prior=b.charged;let cost=prior, rows=[], partial=null, cursor=null, ledger={}, counts={};
 const ch=(key,n=1)=>{if(cost+n>cap)throw Error("budget");cost+=n;ledger[key]=(ledger[key]||0)+n;counts[key]=(counts[key]||0)+n};
 const sum=o=>Object.values(o).reduce((s,x)=>s+x,0);
 const eq=(x,y)=>{if(x.length!==y.length)throw Error("length");for(let i=0;i<x.length;i++){ch("equality");if(x[i]!==y[i])throw Error("oracle mismatch index "+i)}};
 const stencil=M=>M.map(row=>row.flatMap((p,j)=>Object.entries(p).map(([k,c])=>{ch("coefficient_setup");return [j,+k,c]})));
 const apply=(M,x,n)=>{let y=new Uint8Array(3*n);for(let i=0;i<3;i++)for(let s=0;s<n;s++){let v=0;for(const [j,k,c] of M[i]){ch("wrap");let ix=(s-k)%n;if(ix<0)ix+=n;ch("read");let w=x[j*n+ix];ch("field_mul");let prod=(c*w)%5;ch("field_add");v=(v+prod)%5}ch("write");y[i*n+s]=v}return y};
 const evolve=(M,x,n,t)=>{for(let i=0;i<t;i++)x=apply(M,x,n);return x};
 const initial=(n,kind)=>{let x=new Uint8Array(3*n),u=kind.startsWith("seed")?Number(kind.slice(4)):0;for(let i=0;i<x.length;i++){let v=0;if(kind==="ones")v=1;else if(kind.startsWith("hot"))v=i===Number(kind.slice(3))*n?1:0;else if(kind.startsWith("seed")){ch("rng_shift_xor",6);u=(u^(u<<13))>>>0;u=(u^(u>>>17))>>>0;u=(u^(u<<5))>>>0;ch("rng_mod");v=u%5}ch("input_write");x[i]=v}return x};
 const kinds=["zero","hot0","hot1","hot2","ones","seed1","seed2","seed3","seed4"];
 let setup=[], stop="schedule-complete";
 try{
 for(const f of [...a.result,...b.result]){
   cursor={fixture:f.name,phase:"setup"};counts={};
   const F=stencil(f.F),Fi=stencil(f.Fi), arms=[];
   for(const mode of ["weak","strong"]){const m=f[mode];if(!m?.first)continue;const first=m.first, opt=m.bounded.selected;
     const choices=[["first",first]];if(opt.Hcost.weight<first.Hcost.weight)choices.push(["bounded",opt]);
     for(const [label,w] of choices)arms.push({label:mode+"-"+label,H:stencil(w.H),Hi:mode==="strong"?null:stencil(w.Hi)});
   }
   setup.push({fixture:f.name,counts:{...counts},arms:arms.map(x=>x.label)});
   for(const n of [16,64,256])for(const t of [1,4,16])for(const kind of kinds){
     counts={};cursor={fixture:f.name,n,t,kind,phase:"input"};partial={fixture:f.name,n,t,kind,arms:{},checks:0};
     let x=initial(n,kind);partial.input=sum(counts);let base=cost;cursor.phase="direct";
     const y=evolve(Fi,x,n,t);partial.arms.direct=cost-base;
     for(const arm of arms){cursor.phase=arm.label;base=cost;
       const z=apply(arm.H,evolve(F,apply(arm.Hi||arm.H,x,n),n,t),n);partial.arms[arm.label]=cost-base;
       cursor.phase=arm.label+"-compare";eq(y,z);partial.checks++;
     }
     cursor.phase="shared-roundtrip";base=cost;const recovered=evolve(F,y,n,t);partial.roundtripExecution=cost-base;
     cursor.phase="roundtrip-compare";eq(recovered,x);partial.roundtrip=true;
     partial.counts={...counts};partial.charged=sum(counts);rows.push(partial);partial=null;
   }
 }
 }catch(e){stop=String(e.message);if(partial){partial.counts={...counts};partial.charged=sum(counts)}else partial={setupCounts:{...counts},charged:sum(counts)}}
 const grouped={};for(const r of rows){const g=grouped[r.fixture]??={rows:0,checks:0,roundtrips:0,arms:{},byT:{}};g.rows++;g.checks+=r.checks;g.roundtrips+=Number(r.roundtrip);const t=g.byT[r.t]??={rows:0,arms:{}};t.rows++;for(const [k,v] of Object.entries(r.arms)){g.arms[k]=(g.arms[k]||0)+v;t.arms[k]=(t.arms[k]||0)+v}}
 return {schema:"mirror-cyclic-v1",prior,charged:cost,cap,stop,cursor,setup,rows,partial,ledger,grouped,completed:rows.length,expected:8*3*3*9,checkCount:rows.reduce((s,r)=>s+r.checks,0),roundtrips:rows.length};
}
const fs=require("fs");console.log(JSON.stringify(mirrorCyclic(JSON.parse(fs.readFileSync(process.argv[2]||"lift-prefix.json","utf8")),JSON.parse(fs.readFileSync(process.argv[3]||"conjugate-prefix.json","utf8"))),null,2));
