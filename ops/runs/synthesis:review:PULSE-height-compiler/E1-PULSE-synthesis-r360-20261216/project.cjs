// Retrospective arithmetic only; node project.cjs pilot-n32-results.json
const j=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));
const sum=x=>Object.values(x).reduce((s,v)=>s+v,0);
const out=[];
for(const a of [...new Set(j.rows.map(r=>r.a))]){
 const rows=j.rows.filter(r=>r.a===a), tot={A:0,B:0,C:0},picks={A:0,B:0,C:0};
 let oracle=0,guard=0,common=0,dispatch=0;
 for(const r of rows){
  const c=Object.fromEntries(Object.entries(r.costs).map(([k,v])=>[k,sum(v)]));
  for(const k in tot)tot[k]+=c[k];
  oracle+=Math.min(...Object.values(c));
  const chosen=a===16?'B':r.key===0||r.key===4294967295||r.key===1431655765||r.key===2863311530?'A':'C';
  guard+=c[chosen];picks[chosen]++;
  if(a!==16)dispatch+=r.key===0?1:r.key===4294967295?2:r.key===1431655765?3:4;
  common+=sum(r.acquisition)+sum(r.oracle)+sum(r.verification);
 }
 const fixed=Math.min(...Object.values(tot));
 out.push({a,n:rows.length,tot,fixed,oracle,headroom:fixed-oracle,mean:(fixed-oracle)/rows.length,guard,guardSavings:fixed-guard,dispatch,picks,common,guardAfterComparisons:fixed-guard-dispatch});
}
console.log(JSON.stringify(out,null,2));
