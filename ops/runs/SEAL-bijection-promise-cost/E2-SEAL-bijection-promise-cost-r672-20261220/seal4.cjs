// Bounded SEAL n=4 checkpoint. Node.js, no dependencies.
function seal4(){
  const reserve=300000,n=4,w=2,counts={};let total=0;
  function charge(k,v=1){total+=v;counts[k]=(counts[k]||0)+v;if(total>reserve)throw Error("reservation exceeded")}
  const A=[];for(let z=0;z<n**n;z++){let a=[],x=z;for(let i=0;i<n;i++){charge("assignment_digit");a.push(x%n);x=Math.floor(x/n)}A.push(a)}
  const P=A.filter(a=>{charge("permutation_input",n);return new Set(a).size===n});
  const pc=m=>{charge("mask_cost",w);return (m&1)+((m>>1)&1)};
  const same=(i,j,m)=>{let ok=true;for(let b=0;b<w;b++)if(m&(1<<b)){charge("sensor_comparison");if(((i>>b)&1)!==((j>>b)&1))ok=false}return ok};
  const pass=(a,ms)=>{let ok=true;for(let i=0;i<n;i++){charge("row_check");if(!same(i,a[i],ms[i]))ok=false}return ok};
  let best=Infinity,opts=[];
  for(const ms of A){const c=ms.reduce((s,m)=>s+pc(m),0);let k=0;for(const a of P){charge("candidate_check");if(pass(a,ms))k++}if(k===1){if(c<best){best=c;opts=[]}if(c===best)opts.push(ms)}}
  const dp=[0],orders=[[]];
  for(let s=1;s<1<<n;s++){dp[s]=Infinity;for(let i=0;i<n;i++)if(s&(1<<i)){for(let m=0;m<1<<w;m++){let ok=true;for(let j=0;j<n;j++)if(j!==i&&(s&(1<<j))){charge("elimination_pair");if(same(i,j,m))ok=false}let c=pc(m)+dp[s^(1<<i)];if(ok&&c<dp[s]){dp[s]=c;orders[s]=[[i,m],...orders[s^(1<<i)]]}}}}
  if(dp[15]!==best)throw Error("optimizer mismatch");
  const full=Array(n).fill(3),target=[0,1,2,3],sum=6,square=14;
  const results=[];
  for(const ms of opts){const row={masks:ms,unrestricted:0,histogram:0,m1:0,m2:0,m1defect1:0,m2defect2:0,false_m1:[],false_m2:[]};
    for(const a of A){charge("audit_candidate");if(!pass(a,ms))continue;row.unrestricted++;let h=Array(n).fill(0),s=0,q=0;for(const x of a){charge("global_arithmetic",4);h[x]++;s+=x;q+=x*x}const defect=h.reduce((acc,x)=>{charge("defect_check");return acc+Math.max(x-1,0)},0);const identity=a.every((x,i)=>{charge("identity_check");return x===target[i]});
      if(defect===0)row.histogram++;if(s===sum){row.m1++;if(defect<=1)row.m1defect1++;if(!identity)row.false_m1.push(a);if(q===square){row.m2++;if(defect<=2)row.m2defect2++;if(!identity)row.false_m2.push(a)}}}
    results.push(row)}
  let independent=0;for(const a of A){charge("audit_candidate");if(pass(a,full))independent++}
  return {n,w,reserve,total,counts,assignmentCount:A.length,permutationCount:P.length,independent,independentChecks:8,conditionalChecks:best,optimumCount:opts.length,eliminationOrder:orders[15],results};
}
console.log(JSON.stringify(seal4(),null,2));
