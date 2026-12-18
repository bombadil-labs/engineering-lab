'use strict';
function audit(o,p,s){
 const errors=[], summaries=[]; let windows=0,identical=0,primalRows=0,pathEdges=0,cycleEdges=0,boundaryRows=0,baseline=0,baselineFeasible=0,exercise=0,units=0;
 function charge(n){units+=n;if(units>1000000)throw Error("comparison cap")}
 function check(b,...m){if(!b)errors.push(m)}
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 check(equal(p.cohort,s.cohort),"cohort disagreement");
 check(p.completedPrefix===3&&s.completedPrefix===7&&p.error===null&&s.error===null,"prefix/suffix status");
 const rs=[...p.results,...s.results];check(equal(rs.map(r=>r.t),o.out.map(t=>t.g)),"coverage order");
 for(const r of rs){
  const t=o.out.find(t=>t.g===r.t);check(t&&t.B===r.B,"B",r.t);if(!t)continue;
  const seen=new Set();
  for(const w of r.windows){
   const k=w.w+":"+w.a, v=t.windows.find(v=>v.w===w.w&&v.a===w.a);charge(100+5*(w.x2?.length||0)+5*(w.path?.length||w.cycle?.length||0));
   check(!seen.has(k),"duplicate",r.t,k);seen.add(k);windows++;
   check(v&&v.feasible===(w.H!==null)&&(!v.feasible||w.H===v.H),"feasibility/H",r.t,k);
   if(!v)continue;
   const same=v.feasible?equal(w.x2,v.x2)&&equal(w.path,v.path):equal(w.cycle,v.cycle);
   check(same,"certificate mismatch",r.t,k);if(same)identical++;
   if(v.feasible){primalRows+=w.R;pathEdges+=w.path.length;check(w.maxAbs2===v.H&&w.minMargin2===2&&w.R===v.rows,"metadata",r.t,k);
    const e=w.exercise;check(e.perBondCost===2*w.w+7&&e.total===e.inputs*(e.perBondCost+1)&&e.tableBytes===JSON.stringify(w.x2).length,"exercise metadata",r.t,k);exercise++;
   }else cycleEdges+=w.cycle.length;
   if(w.baseline){baseline++;if(w.baseline.feasible)baselineFeasible++;check(w.baseline.feasible===v.feasible,"baseline flag",r.t,k);}
  }
  check(seen.size===t.windows.length,"window coverage",r.t);
  const b=r.boundary,n=2**b.w;let min=Infinity,max=0;
  check(b.w===t.boundary.w&&b.R===t.boundary.rows&&b.table.length===n,"boundary shape",r.t);
  for(let u=0;u<2*n;u++){charge(12);const l=b.table[Math.floor(u/2)],z=b.table[u%n],g=((r.t>>((u>>1)&7))&1)?1:-1;min=Math.min(min,g*(l+z));max=Math.max(max,Math.abs(l),Math.abs(z));boundaryRows++;}
  check(min===2&&max===r.B&&max===t.boundary.max2&&b.tableBytes===JSON.stringify(b.table).length,"boundary direct",r.t,min,max);
  const fs=t.windows.filter(x=>x.feasible);
  const left=fs.filter(x=>x.a===2-x.w).map(x=>[x.w,x.H]),right=fs.filter(x=>x.a===0).map(x=>[x.w,x.H]);
  summaries.push({g:r.t,B:r.B,firstWidth:t.firstWidth,minAtFirst2:t.minAtFirst2,floorWidth:t.floorWidth,floorOffsets:t.floorOffsets,left,right,boundary:{rows:2*n,minMargin2:min,maxAbs2:max}});
 }
 const counts=[p.spent,s.spent,s.cumulative],sums=[Object.values(p.counts).reduce((a,b)=>a+b,0),Object.values(s.counts).reduce((a,b)=>a+b,0)];
 check(sums[0]===counts[0]&&sums[1]===counts[1]&&counts[0]+counts[1]===counts[2]&&s.previous===counts[0],"counter totals");
 return {windows,identical,primalRows,pathEdges,cycleEdges,boundaryRows,baseline,baselineFeasible,exercise,counts,sums,units,summaries,errors};
}
const fs=require('node:fs');const [o,p,s]=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f,'utf8')));const result=audit(o,p,s);console.log(JSON.stringify(result,null,2));if(result.errors.length)process.exitCode=1;
