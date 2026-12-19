/* Inputs: JSON array of {name, rows} from the five immutable author ledgers listed in LEDGER-AUDIT.md. Run node ledger-audit.cjs ledgers.json. */
function audit(ledgers){
 const m=x=>((x%11)+11)%11,inv=x=>{for(let i=1;i<11;i++)if(m(x*i)===1)return i;throw Error("zero inverse")},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sum=a=>a.reduce((s,x)=>s+x,0),mat=(n,k)=>Array.from({length:n},()=>Array(k).fill(0));
 function elim(A,n){A=A.map(r=>r.slice());let rank=0,det=1;for(let c=0;c<n&&rank<A.length;c++){let k=A.findIndex((row,i)=>i>=rank&&m(row[c])!==0);if(k<0){det=0;continue}if(k!==rank){[A[k],A[rank]]=[A[rank],A[k]];det=m(-det)}let v=m(A[rank][c]);det=m(det*v);for(let i=rank+1;i<A.length;i++){let a=m(A[i][c]*inv(v));for(let j=c;j<A[i].length;j++)A[i][j]=m(A[i][j]-a*A[rank][j])}rank++}return{rank,det:rank===n?det:0,A}}
 let totals={},rows=[],errors=[],keys=new Set,charts=new Set,byLedger={};
 for(const {name,rows:rr} of ledgers){let sub={rows:0,dense:0,structured:0,validation:0};for(const row of rr){const key=row.label+":"+row.sign;const fail=[];if(keys.has(key))fail.push("duplicate label/sign");keys.add(key);let chart=JSON.stringify(row.input);if(charts.has(chart))fail.push("duplicate exact chart");charts.add(chart);
 const [c2,c3,b0,b1,b2,p]=row.input.coordinates;let pv=Array.isArray(p)?p:[p,0],D=row.input.cover.D||0;let c1=m(pv[0]*pv[0]+D*pv[1]*pv[1]+pv[0]-4*c2-16*c3);if(m(2*pv[0]*pv[1]+pv[1]))fail.push("nonbase c1");
 const g=[c3,0,c2,0,c1,0,1],T=mat(6,6);for(let j=0;j<5;j++)T[j+1][j]=1;for(let i=0;i<6;i++)T[i][5]=m(-g[i]);const U=T.map((row,i)=>row.map((v,j)=>m(v-+(i===j))));
 const K=mat(36,36),rhs=Array(36).fill(0);const phi=[b0,0,b1,0,b2,0];for(let i=0;i<6;i++)for(let j=0;j<6;j++){let q=6*i+j;rhs[q]=i===0?phi[j]:0;for(let k=0;k<6;k++){K[q][6*i+k]=m(K[q][6*i+k]+T[k][j]);K[q][6*k+j]=m(K[q][6*k+j]-U[i][k])}}
 let rank=elim(K,36).rank,aug=elim(K.map((v,i)=>[...v,rhs[i]]),37).rank;let d=row.arms.dense,s=row.arms.structured,positive=rank===36;
 if(d.solve.result.rank!==rank||s.solve.result.rank!==rank||s.solve.result.gcdDegree!==36-rank)fail.push("rank/gcd");
 if(row.oracle?.rank!==undefined&&row.oracle.rank!==rank)fail.push("external rank");
 if(row.oracle?.g&&!eq(row.oracle.g,g))fail.push("external g");
 if(!row.agreement||!row.external)fail.push("author flags");
 for(const a of [d,s]){for(const phase of [a.solve,a.validation].filter(Boolean)){if(sum(Object.values(phase.cost))!==phase.total)fail.push("phase cost sum")}if(a.total!==a.solve.total+(a.validation?.total||0))fail.push("arm cost sum");if(positive){let B=a.solve.result.B,f=a.solve.result.f,flat=B.flat();if(!K.every((v,i)=>m(sum(v.map((x,j)=>x*flat[j]))-rhs[i])===0))fail.push("linear residual");for(let x=0;x<7;x++){let e=elim(B.map((r,i)=>r.map((v,j)=>m((i===j?x:0)-v))),6).det;let y=m(f.reduceRight((a,c)=>m(a*x+c),0));if(e!==y){fail.push("charpoly");break}}if(a.validation?.result.status!=="accepted"||!eq(a.validation.result.pAgain,p))fail.push("reported validation");if(row.oracle?.f&&!eq(row.oracle.f,f))fail.push("external f");if(row.oracle?.d&&!eq(row.oracle.d[row.sign],a.validation.result.d))fail.push("external d");}else if(a.solve.result.status!=="guard-refusal"||a.validation!==null)fail.push("refusal contract")}
 if(positive&&(!eq(d.solve.result.B,s.solve.result.B)||!eq(d.solve.result.f,s.solve.result.f)||!eq(d.validation.result,s.validation.result)))fail.push("arm equality");
 const cat=positive?"success":"refusal",t=totals[cat]||(totals[cat]={n:0,dense:0,structured:0,validationDense:0,validationStructured:0,consistent:0});t.n++;t.dense+=d.total;t.structured+=s.total;t.validationDense+=d.validation?.total||0;t.validationStructured+=s.validation?.total||0;t.consistent+=+(rank===aug);sub.rows++;sub.dense+=d.total;sub.structured+=s.total;sub.validation+=s.validation?.total||0;
 rows.push({name,key,rank,aug,category:cat,dense:d.total,structured:s.total,validation:s.validation?.total||0,fail});if(fail.length)errors.push({key,fail});
 }byLedger[name]=sub}
 return{rows,totals,byLedger,errors,distinctSources:new Set(rows.map(r=>r.key.replace(/:[^:]+$/,""))).size,distinctCharts:charts.size};
}
if(require.main===module){const fs=require('fs');console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2))}
module.exports=audit;
